"use client";
import { readDraft } from "@/lib/sleigh-draft";
import { validConfig, type Config } from "@/lib/sleigh-config";
import { submission, submissionKey } from "@/lib/sleigh-submission";
import { recruitDemoGuests } from "./demo-recruitment";
import { demoPayment } from "./demo-payment";
import { vacancies } from "../../lib/recruitment.mjs";
import { packageFixture } from "./package-fixtures";
import {
  active,
  tripCounts,
  balancePayment,
  cancelTrip,
  depositPayment,
  ensure,
  expire,
  issue,
  refund,
  type PackageState,
} from "./package-model";
const randomUUID = () => crypto.randomUUID();
const KEY = "snowbound-policy-fixture-v3";
type Disk = {
  previous?: PackageState[];
  state: PackageState;
  session: { user?: string; operator?: boolean };
};
export type PackageCommand =
  | { kind: "refresh"; readOnly?: boolean }
  | { kind: "logout" | "operator" | "reset" }
  | { kind: "login"; age: number; gender: "male" | "female" }
  | { kind: "experience"; trip: string; step: "fill" | "dispatch" }
  | {
      kind: "deposit";
      config: Config;
      trip: string;
      stop: string;
      key: string;
      success: boolean;
      quantity?: number;
    }
  | { kind: "balance"; trip: string; key: string; success: boolean }
  | { kind: "cancel" | "accept-change"; trip: string }
  | {
      kind: "ops";
      trip: string;
      operation:
        | "fill"
        | "dispatch"
        | "fail-dispatch"
        | "cancel-event"
        | "deadline"
        | "expire-balance"
        | "pay-others"
        | "finalize"
        | "finalize-below"
        | "refund-complete"
        | "vacancy"
        | "replace"
        | "change-stop"
        | "invalid-vehicle";
    };
function view(s: PackageState, user?: string, operator = false) {
  const person = s.people.find((p) => p.id === user);
  return {
    now: s.now,
    loggedIn: !!person,
    user: person?.id,
    guest: person?.guest,
    preference: person?.preference,
    operator,
    trips: s.trips.map((t) => ({
      ...t,
      counts: tripCounts(s, t),
      count: active(s, t.id).length,
      paid: active(s, t.id).filter((e) => e.balance === "PAID").length,
      occupied:
        t.status === "ISSUED"
          ? (t.demoOccupied ??
            (active(s, t.id)
              .map((e) => e.seat)
              .filter(Boolean) as string[]))
          : [],
    })),
    entries: s.entries
      .filter((e) => e.user === user)
      .map((e) => {
        const t = s.trips.find((t) => t.id === e.trip)!;
        const issued = t.status === "ISSUED" && e.state === "ACTIVE" && e.balance === "PAID";
        return { ...e, seat: issued ? e.seat : undefined, qr: issued ? e.qr : undefined };
      }),
    mode: "LOCAL_TEST" as const,
    liveOpenCount: 0,
  };
}
export type PackageView = ReturnType<typeof view>;
export async function packageAction(command: PackageCommand, expectedUser?: string) {
  if (!navigator.locks)
    return { ok: false, message: "안전한 테스트 저장을 지원하는 브라우저가 필요해요.", view: null };
  return navigator.locks.request(KEY, async () => {
    let disk: Disk;
    try {
      const raw = localStorage.getItem(KEY);
      disk = raw ? JSON.parse(raw) : { state: packageFixture(), session: {} };
      ensure(disk.state.version === 3, "저장 형식을 확인해 주세요.");
    } catch {
      return {
        ok: false,
        message: "테스트 저장 내역을 읽지 못했어요. 기존 데이터는 보존했어요.",
        view: null,
      };
    }
    disk.state.now = Math.max(disk.state.now, Date.now());
    expire(disk.state);
    for (const t of disk.state.trips) recruitDemoGuests(disk.state, t);
    if (command.kind === "refresh" && command.readOnly)
      return {
        ok: true,
        message: "",
        view: view(disk.state, disk.session.user, disk.session.operator),
      };
    const result = await (async () => {
      const sessionData = disk.session;
      let s = structuredClone(disk.state);
      let message = "";
      try {
        ensure(command && typeof command.kind === "string", "요청을 확인해 주세요.");
        if (command.kind !== "refresh" && expectedUser !== sessionData.user)
          throw new Error("로그인 상태가 바뀌었어요. 다시 시도해 주세요.");
        if (command.kind === "login") {
          const { age, gender } = command;
          ensure(Number.isInteger(age) && age >= 1 && age <= 120, "만 나이를 확인해 주세요.");
          ensure(gender === "male" || gender === "female", "성별을 선택해 주세요.");
          const existing = s.people.find((p) => p.id === sessionData.user);
          ensure(!existing?.guest, "이미 로그인했어요.");
          // 로그아웃 후 새 게스트의 가상 모집과 이전 신청을 분리한다.
          if (process.env.NODE_ENV === "production" && !existing && s.people.some((p) => p.guest)) {
            (disk.previous ??= []).push(s);
            s = packageFixture();
            for (const t of s.trips) recruitDemoGuests(s, t);
          }
          const person = existing ?? { id: randomUUID() };
          person.preference = { age, gender };
          person.guest = true;
          if (!existing) s.people.push(person);
          sessionData.user = person.id;
          delete sessionData.operator;
        } else if (command.kind === "logout") {
          delete sessionData.user;
          delete sessionData.operator;
        } else if (command.kind === "operator") {
          ensure(process.env.NODE_ENV !== "production", "운영 제어는 로컬에서만 제공해요.");
          sessionData.operator = true;
        } else if (command.kind === "reset") {
          s = packageFixture();
          for (const t of s.trips) recruitDemoGuests(s, t);
          delete sessionData.user;
        } else if (command.kind === "deposit") {
          ensure(
            typeof command.key === "string" &&
              command.key.length <= 100 &&
              command.key.length >= 8 &&
              typeof command.success === "boolean",
            "결제 요청을 확인해 주세요.",
          );
          ensure(
            s.people.some((p) => p.id === sessionData.user && p.guest),
            "비회원 로그인을 먼저 해 주세요.",
          );
          const draft = readDraft(command.trip, sessionData.user);
          ensure(
            draft.complete &&
              validConfig(command.config) &&
              JSON.stringify(draft.config) === JSON.stringify(command.config),
            "이 여행의 썰매를 먼저 완성해 주세요.",
          );
          depositPayment(
            s,
            sessionData.user || "",
            command.trip,
            command.stop,
            command.key,
            command.success,
            command.quantity ?? 1,
          );
          if (command.success) {
            const entry = active(s, command.trip).find((e) => e.user === sessionData.user);
            ensure(entry, "본인 신청을 확인해 주세요.");
            const saved = await submission(submissionKey(command.trip, entry.id), draft.config);
            ensure(saved, "썰매를 저장하지 못했어요.");
          }
          message = command.success
            ? "테스트 보증금 결제가 승인됐어요."
            : "테스트 결제에 실패했어요. 인원은 늘지 않았어요.";
        } else if (command.kind === "balance") {
          ensure(
            typeof command.key === "string" &&
              command.key.length >= 8 &&
              command.key.length <= 100 &&
              typeof command.success === "boolean",
            "결제 요청을 확인해 주세요.",
          );
          if (process.env.NODE_ENV === "production") {
            await demoPayment(
              s,
              sessionData.user || "",
              command.trip,
              command.key,
              command.success,
            );
          } else
            balancePayment(s, sessionData.user || "", command.trip, command.key, command.success);
          message = command.success
            ? process.env.NODE_ENV === "production"
              ? "잔금 결제 체험을 완료했어요. 내 탑승권에서 시연 좌석을 확인해요."
              : "테스트 잔금 납부를 확인했어요. 최종 명단과 좌석 확정을 기다려 주세요."
            : "테스트 잔금 결제에 실패했어요.";
        } else if (command.kind === "cancel" || command.kind === "accept-change") {
          const t = s.trips.find((t) => t.id === command.trip),
            e = active(s, command.trip).find((e) => e.user === sessionData.user);
          ensure(t && e, "본인 신청만 변경할 수 있어요.");
          if (command.kind === "accept-change") {
            ensure(t.changedStop, "변경된 거점이 없어요.");
            e.changeAccepted = true;
            e.stop = t.changedStop;
          } else {
            ensure(t.status !== "ISSUED", "좌석 확정 후 취소는 운영 확인이 필요해요.");
            refund(
              s,
              e,
              "개인 신청 취소",
              t.status === "OPEN" || (!!t.changedStop && !e.changeAccepted),
            );
            if (t.status !== "OPEN") t.replacement = true;
          }
        } else if (command.kind === "experience") {
          const t = s.trips.find((t) => t.id === command.trip);
          const mine = active(s, command.trip).find((e) => e.user === sessionData.user);
          ensure(t && mine, "먼저 체험 신청을 완료해 주세요.");
          if (command.step === "fill") {
            ensure(t.status === "OPEN", "이미 모집 완료를 체험했어요.");
            ensure(
              mine.gender === "male" || mine.gender === "female",
              "신청 성별을 확인해 주세요.",
            );
            recruitDemoGuests(s, t, mine.gender);
            ensure(active(s, t.id).length === 10, "성별 모집 현황을 확인해 주세요.");
          } else {
            ensure(t.status === "DISPATCH_PENDING", "모집 완료를 먼저 체험해 주세요.");
            t.status = "CONFIRMED";
            t.balanceDeadline = s.now + 86400000;
            t.confirmedStop = t.stops[0];
          }
        } else if (command.kind === "ops") {
          ensure(
            process.env.NODE_ENV !== "production" && sessionData.operator,
            "운영 시연 권한이 필요해요.",
          );
          const t = s.trips.find((t) => t.id === command.trip);
          ensure(t, "여행을 확인해 주세요.");
          switch (command.operation) {
            case "fill":
            case "replace": {
              const slots = vacancies(tripCounts(s, t));
              const needed = slots.length;
              ensure(needed > 0, "추가할 빈자리가 없어요.");
              for (const gender of slots) {
                const id = randomUUID();
                s.people.push({
                  id,
                  preference: { gender, age: 28 },
                });
                depositPayment(s, id, t.id, t.stops[0], randomUUID(), true);
              }
              break;
            }
            case "dispatch":
              ensure(t.status === "DISPATCH_PENDING", "목표 달성 후 배차할 수 있어요.");
              ensure(t.pairs.length * 2 === t.capacity, "실제 인접 2인석 차량을 확인해 주세요.");
              t.status = "CONFIRMED";
              t.balanceDeadline = s.now + 24 * 3600000;
              t.confirmedStop = t.stops[0];
              break;
            case "invalid-vehicle":
              throw new Error("독립 1인석 차량은 배차할 수 없어요. 확인된 2+2 차량이 필요해요.");
            case "fail-dispatch":
              cancelTrip(s, t, "차량 확보 실패");
              break;
            case "cancel-event":
              cancelTrip(s, t, "행사 취소");
              break;
            case "deadline":
              s.now = Math.max(s.now, t.deadline);
              expire(s);
              break;
            case "expire-balance":
              ensure(t.balanceDeadline, "배차 확정이 필요해요.");
              s.now = t.balanceDeadline;
              expire(s);
              break;
            case "pay-others":
              for (const e of active(s, t.id))
                if (e.user !== sessionData.user && e.balance === "DUE") {
                  if (t.changedStop) {
                    e.changeAccepted = true;
                    e.stop = t.changedStop;
                  }
                  balancePayment(s, e.user, t.id, randomUUID(), true);
                }
              break;
            case "finalize":
            case "finalize-below":
              issue(s, t, command.operation === "finalize-below");
              break;
            case "vacancy": {
              const e = active(s, t.id)
                .filter((e) => e.user !== sessionData.user)
                .at(-1);
              ensure(e && t.status !== "ISSUED", "좌석 확정 전 다른 테스트 참여자가 필요해요.");
              refund(s, e, "테스트 참여자 취소", false);
              t.replacement = true;
              break;
            }
            case "change-stop":
              ensure(t.status === "CONFIRMED", "배차 확정 후 변경할 수 있어요.");
              t.changedStop = t.stops.at(-1);
              break;
            case "refund-complete":
              for (const e of s.entries.filter((e) => e.trip === t.id && e.refund === "REQUESTED"))
                e.refund = "COMPLETED";
              break;
            default:
              throw new Error("지원하지 않는 운영 요청이에요.");
          }
        } else ensure(command.kind === "refresh", "지원하지 않는 요청이에요.");
        disk.state = s;
        disk.session = sessionData;
        return { ok: true, message, view: view(s, sessionData.user, sessionData.operator) };
      } catch (e) {
        return {
          ok: false,
          message: e instanceof Error ? e.message : "요청을 처리하지 못했어요.",
          view: view(disk.state, sessionData.user, sessionData.operator),
        };
      }
    })();
    try {
      localStorage.setItem(KEY, JSON.stringify(disk));
      window.dispatchEvent(new Event("winter-package-update"));
      return result;
    } catch {
      return { ok: false, message: "브라우저 저장 공간을 확인해 주세요.", view: null };
    }
  });
}
