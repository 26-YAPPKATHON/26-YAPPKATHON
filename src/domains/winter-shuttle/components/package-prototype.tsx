"use client";
import { Intro } from "./intro";
import Scene from "@/components/sleigh/scene";
import { validConfig, type Config } from "@/lib/sleigh-config";
import Studio from "@/components/sleigh/sleigh-app";
import { readDraft, saveDraft } from "@/lib/sleigh-draft";
import { GuestForm, guestDescription } from "./guest-form";
import { RudolphRide } from "./rudolph-ride";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, BusFront, Compass, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { PageHeading, CountProgress, InfoList, InfoRow, Notice } from "@/components/noel/content";
import { BrandLogo } from "@/components/noel/brand-logo";
import { MediaCard } from "@/components/noel/media-card";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { CheckFilter } from "@/components/mobile/line-tabs";
import { submission, submissionKey } from "@/lib/sleigh-submission";
import { sleighEntry } from "../sleigh-access";
import { packageAction, type PackageCommand, type PackageView } from "../package-client";
import { DEPOSIT, scheduleValid, type Trip } from "../package-model";
import {
  apiRequest,
  packageApi,
  PackageApiError,
  canApplyLive,
  type ApiFestival,
  type ApiApplication,
  type ApiTicket,
} from "../package-api";
import { festivalMedia } from "../festival-media";
import { TicketPreview } from "./ticket-preview";
import { Landing } from "./landing";

const LOCAL_UI = process.env.NODE_ENV !== "production";
const noSubscribe = () => () => {};
type DisplayTrip = Trip & {
  availability?: ApiFestival["status"];
  counts?: ApiFestival["counts"];
  count: number;
  paid: number;
  occupied: string[];
};
function recruitmentLabel(t: DisplayTrip) {
  if (!t.target || t.availability === "unavailable") return "편성 준비 중";
  if (t.status === "CANCELLED") return tripStatus(t);
  return countLabel(t.counts);
}
function countLabel(c: ApiFestival["counts"]) {
  if (!c) return "성별 인원 미확인";
  const label = (n: number) => (n === c.limit ? "마감" : n + "/" + c.limit);
  return "남 " + label(c.male) + "　여 " + label(c.female);
}
const departureDate = (day: string) =>
  day
    ? new Intl.DateTimeFormat("ko-KR", {
        month: "long",
        day: "numeric",
        weekday: "short",
        timeZone: "Asia/Seoul",
      }).format(new Date(day))
    : "일정 미확인";
const money = (n: number) => `${n.toLocaleString()}원`;
const when = (day: string, time = "") =>
  day ? `${day.replaceAll("-", ".")} ${time}`.trim() : "편성 확인 중";
const stamp = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(value))
    : "미확인";
const stateLabel = {
  OPEN: "모집 중",
  DISPATCH_PENDING: "배차 대기",
  CONFIRMED: "잔금 납부",
  ISSUED: "탑승 확정",
  CANCELLED: "여행 취소",
};
const readableTitle = (title: string) =>
  title.replace(/\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "").trim();
const tripStatus = (t: DisplayTrip) =>
  t.availability === "unavailable" ? "편성 준비 중" : stateLabel[t.status];
function fromApi(f: ApiFestival): DisplayTrip {
  const day = (iso: string | null | undefined) =>
    iso
      ? new Intl.DateTimeFormat("sv-SE", {
          timeZone: "Asia/Seoul",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(iso))
      : "";
  const time = (iso: string | null | undefined) =>
    iso
      ? new Intl.DateTimeFormat("ko-KR", {
          timeZone: "Asia/Seoul",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date(iso))
      : "";
  return {
    id: f.id,
    festival: f.id,
    title: readableTitle(f.title),
    availability: f.status,
    location: f.place || f.destination || "장소 확인 중",
    image: festivalMedia(f.title)?.image || f.imageUrl || "/illustrations/winter-clay.webp",
    media: festivalMedia(f.title),
    imageKind: festivalMedia(f.title) ? "photo" : "illustration",
    imageAlt: festivalMedia(f.title)?.caption ?? readableTitle(f.title),
    source: f.source?.startsWith("http") ? f.source : "",
    credit: f.source || "",
    period: "행사 기간은 공식 안내에서 확인",
    eventStart: f.date || "",
    eventEnd: f.date || "",
    outbound: day(f.outbound?.departAt),
    inbound: day(f.return?.departAt),
    time: time(f.outbound?.departAt),
    returnTime: time(f.return?.departAt),
    returnStop: f.return?.origin || "",
    stops: f.stops?.map((s) => s.name) || [],
    price: f.fare ?? 0,
    target: f.target ?? 0,
    capacity: f.capacity ?? 0,
    ageMin: f.ageMin,
    ageMax: f.ageMax,
    deadline: f.deadlineAt ? Date.parse(f.deadlineAt) : 0,
    status: (
      {
        recruiting: "OPEN",
        closed: "DISPATCH_PENDING",
        confirmed: "CONFIRMED",
        cancelled: "CANCELLED",
        unavailable: "CANCELLED",
      } as const
    )[f.status],
    pairs: [],
    replacement: false,
    operator: "운영 담당 확인 중",
    counts: f.counts,
    count: f.joined,
    paid: 0,
    occupied: [],
  };
}
function JourneySchedule({ trip: t, stop }: { trip: Trip; stop: string }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="shrink-0 text-content-subtle">가는 편</dt>
        <dd className="text-right">
          {when(t.outbound, t.time)}
          <br />
          {stop}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="shrink-0 text-content-subtle">오는 편</dt>
        <dd className="text-right">
          {when(t.inbound, t.returnTime)}
          <br />
          {t.returnStop || "장소 확인 중"}
        </dd>
      </div>
    </dl>
  );
}
function PackageSeats({
  pairs,
  mine,
  occupied,
}: {
  pairs: [string, string][];
  mine: string;
  occupied: string[];
}) {
  return (
    <div className="py-4">
      <div className="mb-5 flex justify-between text-sm text-content-subtle">
        <span>버스 앞쪽 / 운전석</span>
        <span>2+2 배열</span>
      </div>
      <div className="space-y-3">
        {Array.from({ length: Math.ceil(pairs.length / 2) }, (_, r) => (
          <div key={r} className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((c) => {
              if (c === 2)
                return (
                  <span key={c} className="self-center text-center text-xs text-content-subtle">
                    {r === 0 ? "통로" : ""}
                  </span>
                );
              const label = pairs[r * 2 + (c > 2 ? 1 : 0)]?.[c % 3 === 0 ? 0 : 1];
              if (!label) return <span key={c} />;
              return (
                <div
                  key={c}
                  data-seat={label}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-md border text-sm ${mine === label ? "border-primary bg-primary font-bold text-primary-foreground" : occupied.includes(label) ? "bg-muted text-content-subtle" : "bg-surface text-content"}`}
                >
                  {label}
                  {mine === label && <span className="text-xs">내 자리</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-5 text-caption text-content-subtle">
        파랑: 내 자리 / 회색: 예약석 / 흰색: 빈자리
        <br />
        창가 A와 D, 통로 B와 C. 통로 건너편은 옆자리로 배정하지 않아요.
      </p>
    </div>
  );
}
function PersonalTicket({
  trip: t,
  seat,
  reference,
  stop,
  container,
  pairs,
  occupied,
  seatVisible,
  onSeatChange,
}: {
  trip: Trip;
  seat: string;
  reference: string;
  stop: string;
  container: HTMLElement | null;
  pairs: [string, string][];
  occupied: string[];
  seatVisible?: boolean;
  onSeatChange?: (open: boolean) => void;
}) {
  const [localOpen, setLocalOpen] = useState(false);
  const seatOpen = seatVisible ?? localOpen;
  const setSeatOpen = onSeatChange ?? setLocalOpen;
  return (
    <article className="overflow-hidden rounded-3xl bg-secondary">
      <div className="relative px-5 pt-5 pb-24">
        <p className="text-xs font-semibold tracking-widest text-primary">
          NOËL, SOLO / ROUND TRIP
        </p>
        <h2 className="mt-3 text-xl font-bold">{t.title}</h2>
        <p className="mt-2 text-sm">{when(t.outbound)}</p>
        <Image
          src="/illustrations/winter-clay.webp"
          width={140}
          height={100}
          alt=""
          className="absolute right-5 bottom-0 h-24 w-36 object-contain"
        />
      </div>
      <div className="rounded-t-3xl bg-surface p-5">
        <p className="mb-4 text-sm font-semibold text-primary">시연 왕복 탑승권 / 실제 탑승 불가</p>
        <JourneySchedule trip={t} stop={stop} />
        <div className="my-5 grid grid-cols-2 border-y py-4">
          <div>
            <p className="text-caption text-content-subtle">가는 편 출발</p>
            <p className="mt-1 text-3xl font-bold">{t.time}</p>
          </div>
          <div>
            <p className="text-caption text-content-subtle">1호차 / 내 좌석</p>
            <p className="mt-1 text-3xl font-bold">{seat}</p>
          </div>
        </div>
        <MobileBottomSheet
          container={container}
          open={seatOpen}
          onOpenChange={setSeatOpen}
          title="내 좌석"
          description={`${when(t.outbound, t.time)} / ${stop}`}
          trigger={
            <Button variant="outline" className="w-full">
              내 좌석 보기
            </Button>
          }
        >
          <PackageSeats pairs={pairs} mine={seat} occupied={occupied} />
        </MobileBottomSheet>
        <div className="mt-5 border-t border-dashed pt-5">
          <div
            aria-label="테스트 QR 참조 모형, 실제 탑승 불가"
            className="mx-auto grid size-24 grid-cols-7 gap-0.5 border-4 border-content p-1"
          >
            {Array.from({ length: 49 }, (_, i) => (
              <span
                key={i}
                className={
                  (reference.charCodeAt(i % reference.length) + i) % 3 ? "bg-content" : "bg-surface"
                }
              />
            ))}
          </div>
          <p className="mt-3 text-caption text-content-subtle">
            {t.operator && t.operator !== "로컬 테스트 운행 담당" && (
              <>
                {t.operator}
                <br />
              </>
            )}
            대화와 도착 후 동행은 각자 선택해요.
          </p>
          <p className="mt-3 text-sm">
            첫 인사가 어렵다면 “이번 축제에서 가장 보고 싶은 건 무엇인가요?”
          </p>
        </div>
      </div>
    </article>
  );
}
const guideContent = {
  "이용 안내":
    "운영팀이 편성한 서울 출발 왕복 상품에 본인 한 자리만 신청해요. 희망 탑승 거점은 편성된 선택지에서 고르고, 가는 편과 오는 편 일정은 함께 신청해요. 대화와 현지 동행은 선택이에요.",
  "요금과 환불":
    "고정 왕복 요금에 보증금 10,000원이 포함돼요. 배차 확정 후 24시간 안에 요금에서 보증금을 뺀 잔금을 내요. 추가 분담금은 없어요. 모집 마감 전 개인 취소와 목표 미달, 배차 실패, 행사 취소는 전액 환불 요청 대상이에요. 요청과 완료는 따로 표시해요. 마감 후 취소와 미납은 운영 검토가 필요하며 일괄 몰수하지 않아요.",
  "탑승 안내":
    "목표를 채우면 모집을 즉시 마감하고 배차를 요청해요. 배차, 잔금과 최종 명단, 거점과 시각 및 좌석이 확정된 본인에게만 왕복 탑승권을 제공해요. 결원 보충 후에도 남녀 인원이 맞지 않으면 마지막 보증금 결제자는 발권하지 않고 전액 환불을 요청해요. 목표 미만 운행은 고정 가격으로 가능한지 운영 확인이 필요해요.",
  "옆자리 정하는 법":
    "최종 납부 명단이 확정되면 꾸민 썰매와 나이를 보고 나란히 앉을 좌석을 배정해요. 개인별 입력 정보와 점수는 공개하지 않아요.",
  "이용 도움말": "체험용 서비스라 실제 인증 발송, 금융 결제와 차량 배차를 하지 않아요.",
};
function DomainGuide({
  topic,
  container,
  className = "",
  onReset,
}: {
  topic: keyof typeof guideContent;
  container: HTMLElement | null;
  className?: string;
  onReset?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <MobileBottomSheet
      container={container}
      open={open}
      onOpenChange={setOpen}
      title={topic}
      description="Noël, Solo 이용 안내"
      trigger={<button className={className}>{topic}</button>}
    >
      <p className="text-sm leading-relaxed">{guideContent[topic]}</p>
      {topic === "이용 도움말" && LOCAL_UI && (
        <>
          <Link href="/?panel=operator" className="mt-6 block text-sm underline">
            분리된 운영 테스트 화면
          </Link>
          <button
            className="mt-5 text-sm underline"
            onClick={() => {
              if (confirm("현재 UI 테스트 내역만 초기화할까요? 이전 초안 내역은 보존돼요.")) {
                onReset?.();
                setOpen(false);
              }
            }}
          >
            UI 테스트 내역 초기화
          </button>
        </>
      )}
    </MobileBottomSheet>
  );
}
function nextStep(trip: Trip, entry: PackageView["entries"][number], submitted: boolean) {
  if (entry.seat) return "탑승권이 발급됐어요. 출발 시각과 내 좌석을 확인하세요.";
  if (entry.balance === "PAID") return "좌석 배정을 기다리고 있어요.";
  if (!submitted)
    return "본인 썰매를 제출해 주세요. 제출한 장식은 비공개이며 한 번만 제출할 수 있어요.";
  if (trip.status === "OPEN") return "썰매를 제출했어요. 모집이 끝나면 배차를 기다려 주세요.";
  if (trip.status === "DISPATCH_PENDING") return "모집이 완료됐어요. 배차 후 잔금을 낼 수 있어요.";
  return "잔금을 납부하면 좌석 배정이 진행돼요.";
}

type Screen = {
  tab: string;
  selected: string | null;
  stage: string;
  stop: string;
  landing: boolean;
  account: boolean;
  seatTrip: string;
  query: string;
  onlyOpen: boolean;
  region: string;
};

const screenKey = "noel-current-screen";
function readScreen(): Partial<Screen> {
  try {
    return history.state?.noel ?? JSON.parse(sessionStorage.getItem(screenKey) || "{}") ?? {};
  } catch {
    return {};
  }
}

export default function PackagePrototype({
  validateAction,
}: {
  validateAction: (ids: string[]) => Promise<{ ok: boolean }>;
}) {
  const [data, setData] = useState<PackageView | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [frame, setFrame] = useState<HTMLDivElement | null>(null),
    scroll = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState("explore"),
    [selected, setSelected] = useState<string | null>(null),
    [query, setQuery] = useState(""),
    [onlyOpen, setOnlyOpen] = useState(false);
  const [region, setRegion] = useState("전체");
  const [stage, setStage] = useState(""),
    [stop, setStop] = useState(""),
    [account, setAccount] = useState(false),
    [apiGender, setApiGender] = useState("");
  const [preview, setPreview] = useState<boolean | null>(null),
    [showModes, setShowModes] = useState(false),
    [operator, setOperator] = useState(false),
    [landing, setLanding] = useState(false),
    [welcomeChoice, setWelcome] = useState<boolean | null>(null);
  const [transport, setTransport] = useState<"fixture" | "api">("fixture"),
    [live, setLive] = useState<ApiFestival[]>([]),
    [liveLoaded, setLiveLoaded] = useState(false),
    [ineligible, setIneligible] = useState<string | null>(null),
    [detail, setDetail] = useState<ApiFestival | null>(null),
    [liveEntries, setLiveEntries] = useState<ApiApplication[]>([]),
    [liveTicket, setLiveTicket] = useState<ApiTicket | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [failedDeposit, setFailedDeposit] = useState(false);
  const [seatTrip, setSeatTrip] = useState("");
  const [ready, setReady] = useState(false);
  const restoring = useRef(true);
  const paymentKey = useRef("");
  const stageTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    stageTitle.current?.focus();
  }, [stage]);
  // 처음 들어온 탭에만 랜딩(welcome)을 보여 준다. 보던 화면이 있거나 시연 패널이면 바로 앱으로 간다.
  // 로고로 여는 자세한 소개(Intro)는 landing 상태로 따로 다룬다.
  const returning = useSyncExternalStore(
    noSubscribe,
    () =>
      !!sessionStorage.getItem("noel-current-screen") ||
      new URLSearchParams(location.search).has("panel"),
    () => false,
  );
  const welcome = welcomeChoice ?? !returning;

  const [submitted, setSubmitted] = useState<Record<string, Config | null>>({});
  useEffect(() => {
    if (!data || (tab !== "journey" && tab !== "tickets")) return;
    const entries = data.entries.filter((e) => sleighEntry(data, e.trip)?.id === e.id);
    let current = true;
    async function refreshSleighs() {
      const saved = await Promise.all(
        entries.map(
          async (e) =>
            [e.id, await submission(submissionKey(e.trip, e.id)).catch(() => null)] as const,
        ),
      );
      if (current) setSubmitted(Object.fromEntries(saved));
    }
    const channels = entries.map((e) => new BroadcastChannel(submissionKey(e.trip, e.id)));
    for (const channel of channels) channel.onmessage = refreshSleighs;
    void refreshSleighs();
    window.addEventListener("pageshow", refreshSleighs);
    window.addEventListener("focus", refreshSleighs);
    return () => {
      current = false;
      channels.forEach((channel) => channel.close());
      window.removeEventListener("pageshow", refreshSleighs);
      window.removeEventListener("focus", refreshSleighs);
    };
  }, [data, tab]);

  const action = async (cmd: PackageCommand) => {
    setBusy(true);
    const result = await packageAction(cmd, data?.user);
    if (result.view) setData(result.view);
    setMessage(result.message);
    setBusy(false);
    return result;
  };
  useEffect(() => {
    let alive = true;
    packageAction({ kind: "refresh" }).then((r) => {
      if (alive) {
        setData(r.view);
        setMessage(r.message);
        const panel = new URLSearchParams(location.search).get("panel");
        const modes = panel === "preview" || (LOCAL_UI && panel === "operator");
        setShowModes(modes);
        if (modes && sessionStorage.getItem("noel-transport") === "api") {
          setTransport("api");
          packageApi
            .list()
            .then((r) => (setLive(r.festivals), setLiveLoaded(true)))
            .catch(() => setMessage("로컬 API 연결을 확인해 주세요."));
          packageApi
            .applications()
            .then((r) => setLiveEntries(r.applications))
            .catch(() => {});
          try {
            const saved = JSON.parse(sessionStorage.getItem("noel-current-screen") || "{}");
            if (saved.selected)
              packageApi
                .detail(saved.selected)
                .then(setDetail)
                .catch(() => {});
          } catch {
            /* keep stored history */
          }
        }

        setOperator(LOCAL_UI && new URLSearchParams(location.search).get("panel") === "operator");
        if (modes) {
          const screen = readScreen();
          setSelected(screen.selected || null);
          setTab(screen.tab || "explore");
        } else {
          const requested = new URLSearchParams(location.search).get("decorate");
          const destination = r.view?.trips.find((trip) => trip.id === requested);
          if (destination) {
            const existing = r.view?.entries.some((e) => e.trip === destination.id);
            const screen = existing
              ? { tab: "journey" }
              : {
                  selected: destination.id,
                  stage:
                    destination.status === "OPEN" && destination.count < destination.target
                      ? "studio"
                      : "",
                };
            history.replaceState({ noel: screen }, "", "/");
          }
          restore(r.view);
          setReady(true);
        }
      }
    });
    function restore(view: PackageView | null) {
      const screen = readScreen();
      const trip = view?.trips.find((t) => t.id === screen.selected);
      const stop = trip?.stops.find((point) => point === screen.stop) ?? trip?.stops[0] ?? "";
      const eligible =
        trip?.status === "OPEN" &&
        trip.count < trip.target &&
        scheduleValid(trip) &&
        !view?.entries.some((e) => e.trip === trip.id);
      restoring.current = true;
      setSelected(trip?.id ?? null);
      setTab(
        trip
          ? "explore"
          : screen.tab === "journey" || screen.tab === "tickets"
            ? screen.tab
            : "explore",
      );
      setLanding(!trip && screen.landing === true);
      // 저장된 화면이 없는 새 탭은 랜딩부터 보여 준다.
      setWelcome(Object.keys(screen).length === 0);
      setAccount(!trip && screen.account === true && !view?.loggedIn);
      setSeatTrip(view?.entries.find((e) => e.trip === screen.seatTrip && e.seat)?.trip ?? "");
      setQuery(typeof screen.query === "string" ? screen.query : "");
      setOnlyOpen(screen.onlyOpen === true);
      setRegion(screen.region || "전체");
      setStop(stop);
      paymentKey.current = crypto.randomUUID();
      setStage(
        eligible && screen.stage
          ? screen.stage === "studio" || !readDraft(trip.id, view?.user).complete
            ? "studio"
            : !view?.guest
              ? "guest"
              : screen.stage === "payment" && stop === screen.stop
                ? "payment"
                : "stop"
          : "",
      );
      scroll.current?.scrollTo({ top: 0 });
    }
    function back() {
      if (!history.state?.noel) return;
      void packageAction({ kind: "refresh", readOnly: true }).then((r) => {
        if (!alive) return;
        setData(r.view);
        setMessage(r.message);
        restore(r.view);
      });
    }
    window.addEventListener("popstate", back);
    return () => {
      alive = false;
      window.removeEventListener("popstate", back);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const screen: Screen = {
      tab,
      selected,
      stage,
      stop,
      landing,
      account,
      seatTrip,
      query,
      onlyOpen,
      region,
    };
    const previous: Screen | undefined = history.state?.noel;
    const push =
      previous &&
      !restoring.current &&
      ((selected && previous.selected !== selected) ||
        (landing && !previous.landing) ||
        (account && !previous.account) ||
        (seatTrip && !previous.seatTrip) ||
        (stage && !previous.stage) ||
        (previous.stage === "studio" && (stage === "guest" || stage === "stop")) ||
        (stage === "payment" && previous.stage === "stop") ||
        (tab !== previous.tab && !previous.stage));
    restoring.current = false;
    if (push) history.pushState({ noel: screen }, "");
    else history.replaceState({ noel: screen }, "");
    sessionStorage.setItem(screenKey, JSON.stringify(screen));
  }, [ready, tab, selected, stage, stop, landing, account, seatTrip, query, onlyOpen, region]);

  const error = (e: unknown) => {
    if (e instanceof PackageApiError) {
      setMessage(e.message);

      if (e.code === "UNAUTHORIZED") setStage("");
      if (e.code === "ONBOARDING_REQUIRED") setStage("");
      if (e.code === "ALREADY_APPLIED" || e.code === "FORBIDDEN") {
        setStage("");
        setSelected(null);
        setTab("journey");
      }
      if (e.code === "AGE_NOT_ALLOWED") {
        if (detail)
          setMessage(
            `이 여행은 ${detail.ageMin}~${detail.ageMax}세가 참여할 수 있어요. 다른 여행을 살펴보세요.`,
          );
        setIneligible(selected);
        setStage("");
      }
      if (e.code === "FESTIVAL_FULL") {
        setStage("");
        setSelected(null);
        setTab("explore");
        packageApi
          .list()
          .then((r) => setLive(r.festivals))
          .catch(() => {});
      }
    } else setMessage("연결을 확인한 뒤 다시 시도해 주세요.");
  };
  const loadLive = async () => {
    setBusy(true);
    try {
      setLive((await packageApi.list()).festivals);
      setLiveLoaded(true);
      try {
        const applications = (await packageApi.applications()).applications;
        const enriched = await Promise.all(
          applications.map(async (a) => {
            try {
              return {
                ...a,
                festival: { ...a.festival, ...(await packageApi.detail(a.festival.id)) },
              };
            } catch {
              return a;
            }
          }),
        );
        setLiveEntries(enriched);
      } catch (e) {
        if (!(e instanceof PackageApiError && e.code === "UNAUTHORIZED")) throw e;
      }
    } catch (e) {
      error(e);
    } finally {
      setBusy(false);
    }
  };
  const nav = (value: string) => {
    setLanding(false);
    setStage("");
    setSeatTrip("");
    setTab(value);
    setSelected(null);
    setMessage("");
    setLiveTicket(null);
    if (showModes) sessionStorage.setItem(screenKey, JSON.stringify({ tab: value }));
    scroll.current?.scrollTo({ top: 0 });
    if (transport === "api") void loadLive();
  };
  const trips = transport === "fixture" ? data?.trips || [] : live.map(fromApi);
  const t =
    transport === "fixture"
      ? trips.find((t) => t.id === selected)
      : detail && detail.id === selected
        ? fromApi(detail)
        : undefined;
  const mine =
    transport === "fixture"
      ? data?.entries.find((e) => e.trip === selected)
      : liveEntries.find((e) => e.festival.id === selected && e.status !== "cancelled");
  const open = async (id: string) => {
    setSelected(id);
    setMessage("");
    setPreview(null);
    if (showModes)
      sessionStorage.setItem(screenKey, JSON.stringify({ tab: "explore", selected: id }));
    scroll.current?.scrollTo({ top: 0 });
    if (transport === "api") {
      setBusy(true);
      try {
        const f = await packageApi.detail(id);
        setDetail(f);
        setStop(f.stops?.[0]?.name || "");
      } catch (e) {
        error(e);
      } finally {
        setBusy(false);
      }
    } else setStop(trips.find((t) => t.id === id)?.stops[0] || "");
  };
  const gender = transport === "fixture" ? data?.preference?.gender : apiGender;
  const age = transport === "fixture" ? data?.preference?.age : undefined;
  const blocked =
    t && age !== undefined && (age < t.ageMin || age > t.ageMax)
      ? `이 여행은 만 ${t.ageMin}~${t.ageMax}세가 참여할 수 있어요.`
      : data?.entries.some((e) => e.trip === selected) && transport === "fixture"
        ? "이미 신청한 여행이에요."
        : !t?.counts ||
            !(gender === "male" || gender === "female") ||
            t.counts[gender] >= t.counts.limit
          ? "해당 성별 모집이 마감됐어요."
          : "";
  const login = async (gender: "male" | "female", age: number) => {
    const r = await action({ kind: "login", gender, age });
    if (!r.ok) return;
    if (selected) {
      const draft = readDraft(selected, data?.user);
      if (!draft.complete || !r.view?.user) {
        setStage("studio");
        return;
      }
      saveDraft(selected, draft.config, true, r.view.user);
      if (data?.user !== r.view.user) saveDraft(selected, [], false, data?.user);
      setStage("stop");
    } else setAccount(false);
  };
  const guestForm = (
    <GuestForm
      busy={busy}
      onLogin={login}
      onCancel={() => {
        setAccount(false);
        setStage("");
      }}
    />
  );
  const start = async () => {
    setAgreed(false);
    setFailedDeposit(false);
    if (mine) {
      nav("journey");
      return;
    }
    setMessage("");
    paymentKey.current = crypto.randomUUID();
    if (transport === "api") {
      try {
        const { profile } = await packageApi.profile();
        if (profile?.gender !== "male" && profile?.gender !== "female") {
          setMessage("테스트 프로필을 확인해 주세요.");
          return;
        }
        setApiGender(profile.gender);
        setStage("studio");
      } catch (e) {
        error(e);
      }
      return;
    }
    const result = await action({ kind: "refresh" });
    if (result.ok) setStage("studio");
  };
  const pay = async (success: boolean) => {
    if (!t || blocked || (gender !== "male" && gender !== "female")) return;
    const draft = readDraft(t.id, data?.user);
    if (!draft.complete || !validConfig(draft.config)) {
      setStage("studio");
      return;
    }
    if (transport === "api") {
      if (!success) {
        setMessage("API 결제 실패는 서버 테스트 공급자에서만 제어해요.");
        return;
      }
      setBusy(true);
      try {
        const point = detail?.stops?.find((s) => s.name === stop);
        if (!point) throw new Error();
        const application = await packageApi.apply(t.id, point.id, paymentKey.current, gender);
        await apiRequest(
          "/me/applications/" + encodeURIComponent(application.applicationId) + "/sleigh",
          { method: "POST", body: JSON.stringify(draft.config) },
        );
        saveDraft(t.id, [], false, data?.user);
        setStage("");
        await loadLive();
        nav("journey");
      } catch (e) {
        error(e);
      } finally {
        setBusy(false);
      }
    } else {
      if (success) {
        setBusy(true);
        try {
          if (!(await validateAction(draft.config.map((item) => item.id))).ok) throw Error();
        } catch {
          setMessage("장식을 확인하지 못했어요. 다시 시도해 주세요.");
          setBusy(false);
          return;
        }
      }
      const r = await action({
        kind: "deposit",
        config: draft.config,
        trip: t.id,
        stop,
        key: paymentKey.current,
        success,
      });
      setFailedDeposit(r.ok && !success);
      if (r.ok && success) {
        nav("journey");
        saveDraft(t.id, [], false, data?.user);
      } else paymentKey.current = crypto.randomUUID();
    }
  };
  const visible = trips.filter(
    (t) =>
      (region === "전체" || region === "서울") &&
      (!query.trim() ||
        [t.title, t.location, ...t.stops].some((text) => text.includes(query.trim()))) &&
      (!onlyOpen || (t.status === "OPEN" && !!t.counts && t.count < t.target)),
  );
  const canJoin =
    t &&
    ineligible !== t.id &&
    !!t.counts &&
    (transport === "api"
      ? LOCAL_UI && !!detail && canApplyLive(detail)
      : scheduleValid(t) && t.status === "OPEN" && t.count < t.target);
  const unavailable = !mine && (!canJoin || (transport === "fixture" && data?.guest && !!blocked));
  const footer = (
    <footer className="mt-10 border-t px-section pt-7 pb-8">
      <p className="flex items-center gap-2 font-semibold text-content-subtle">
        <BusFront className="size-5" />
        Noël, Solo
      </p>
      <div className="mt-5 flex flex-wrap gap-y-3 text-xs text-content-subtle">
        {(["이용 안내", "요금과 환불", "탑승 안내", "이용 도움말"] as const).map((key, i) => (
          <DomainGuide
            key={key}
            topic={key}
            container={frame}
            className={i ? "ml-3 border-l pl-3" : ""}
            onReset={() =>
              void packageAction({ kind: "operator" }, data?.user).then(() =>
                action({ kind: "reset" }),
              )
            }
          />
        ))}
      </div>
      <p className="mt-5 text-caption leading-relaxed text-content-subtle">
        서울에서 지역 축제까지 함께 떠나요.
        <br />
        여행지에서의 관람과 동행은 자유롭게 선택해요.
      </p>
      {t?.media && (
        <p className="mt-3 text-xs leading-relaxed text-content-subtle">
          사진{" "}
          <a href={t.media.source} target="_blank" rel="noreferrer" className="underline">
            {t.media.author}
          </a>{" "}
          /{" "}
          <a href={t.media.licenseUrl} target="_blank" rel="noreferrer" className="underline">
            {t.media.license}
          </a>{" "}
          / 크기 축소와 WebP 변환
        </p>
      )}
      {t?.source && (
        <a
          href={t.source}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block text-xs text-content-subtle underline"
        >
          행사 정보 출처
        </a>
      )}
    </footer>
  );
  const ops = async (operation: Extract<PackageCommand, { kind: "ops" }>["operation"]) => {
    if (!selected) return;
    if (transport === "api") {
      setBusy(true);
      try {
        const path =
          operation === "fill"
            ? "fill"
            : operation === "dispatch"
              ? "dispatch"
              : operation === "refund-complete"
                ? "refund-complete"
                : "cancel";
        const { apiRequest } = await import("../package-api");
        await apiRequest(`/demo/festivals/${encodeURIComponent(selected)}/${path}`, {
          method: "POST",
          body: ["fail-dispatch", "deadline"].includes(operation)
            ? JSON.stringify({
                reason: operation === "deadline" ? "not_enough_people" : "dispatch_failed",
              })
            : undefined,
        });
        await loadLive();
        await packageApi.detail(selected).then(setDetail);
      } catch (e) {
        error(e);
      } finally {
        setBusy(false);
      }
    } else await action({ kind: "ops", trip: selected, operation });
  };
  if (welcome)
    return (
      <Landing
        onStart={() => {
          setWelcome(false);
          nav("explore");
        }}
      />
    );
  if (landing)
    return (
      <Intro
        trip={trips.find((t) => t.status === "OPEN" && t.count < t.target && scheduleValid(t))}
        browse={() => nav("explore")}
        open={(id) => {
          setLanding(false);
          void open(id);
        }}
      />
    );
  if (t && stage === "studio" && !mine && canJoin) {
    return (
      <main
        data-testid="phone-frame"
        className="mx-auto h-dvh max-w-app overflow-y-auto bg-background pb-safe-bottom"
      >
        <Studio
          key={JSON.stringify([t.id, data?.user])}
          remote={false}
          disabled={busy}
          draft={{
            trip: t.id,
            back: () => history.back(),
            owner: data?.user,
          }}
          onHang={(config) => {
            if (!validConfig(config) || busy) return;
            saveDraft(t.id, config, true, data?.user);
            setStage(data?.guest || transport === "api" ? "stop" : "guest");
          }}
        />
      </main>
    );
  }
  return (
    <div className="flex min-h-dvh justify-center bg-muted">
      <div
        ref={setFrame}
        data-testid="phone-frame"
        className="relative flex h-dvh w-full max-w-app flex-col overflow-hidden bg-background text-content"
      >
        <header className="flex h-app-bar shrink-0 items-center justify-between border-b px-page pt-safe-top">
          <button
            aria-label={selected || landing ? "여행 목록" : "Noël, Solo 소개"}
            onClick={() => {
              if (selected || landing) nav("explore");
              else {
                setLanding(true);
                scroll.current?.scrollTo({ top: 0 });
              }
            }}
            className="flex h-11 items-center justify-center"
          >
            {selected || landing ? <ArrowLeft className="size-5" /> : <BrandLogo />}
          </button>
          {operator && <span>운영 시연</span>}
          {selected && <span className="ml-2 flex-1 font-bold">여행 상세</span>}
          {!selected && !operator && transport === "fixture" && (
            <MobileBottomSheet
              container={frame}
              open={account}
              onOpenChange={(v) => {
                setMessage("");
                setAccount(v);
              }}
              title={data?.loggedIn ? "내 정보" : "비회원 로그인"}
              description={
                data?.loggedIn
                  ? "로그아웃하면 다음에는 새 비회원으로 시작해요. 이전 신청으로 돌아올 수 없어요."
                  : guestDescription
              }
              trigger={
                <Button disabled={!data || busy} variant="ghost" className="h-11 text-primary">
                  {data?.loggedIn ? "내 정보" : "비회원 로그인"}
                </Button>
              }
            >
              {data?.loggedIn ? (
                <div className="space-y-4">
                  {data.guest && (
                    <p className="font-semibold">
                      {data.preference?.gender === "male" ? "남성" : "여성"} / 만{" "}
                      {data.preference?.age}세
                    </p>
                  )}
                  <Button
                    className="h-12 w-full"
                    variant="outline"
                    disabled={busy}
                    onClick={async () => {
                      if ((await action({ kind: "logout" })).ok) {
                        setAccount(false);
                        nav("explore");
                      }
                    }}
                  >
                    로그아웃
                  </Button>
                </div>
              ) : (
                guestForm
              )}
              {message && <p role="alert">{message}</p>}
            </MobileBottomSheet>
          )}
        </header>
        <div
          ref={scroll}
          data-testid="phone-scroll"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6"
        >
          {transport === "fixture" && !showModes && (
            <p className="px-section py-2 text-xs text-muted-foreground">
              가상 참가자와 함께하는 체험으로 실제 예약이나 결제는 없어요.
            </p>
          )}
          {showModes && (
            <div className="flex items-center justify-between border-b bg-secondary px-section py-2 text-xs">
              <span>
                {transport === "fixture"
                  ? "가상 참가자와 여행 체험 / 실제 예약과 결제 없음"
                  : "로컬 API 테스트 / 실제 예약과 결제 없음"}
              </span>
              <button
                disabled={busy}
                className="underline"
                onClick={() => {
                  setTransport(transport === "fixture" ? "api" : "fixture");
                  sessionStorage.setItem(
                    "noel-transport",
                    transport === "fixture" ? "api" : "fixture",
                  );
                  setSelected(null);
                  setMessage("");
                  if (transport === "fixture") void loadLive();
                }}
              >
                {LOCAL_UI
                  ? transport === "fixture"
                    ? "API 연결"
                    : "UI 테스트"
                  : transport === "fixture"
                    ? "등록 행사 보기"
                    : "여행 체험"}
              </button>
            </div>
          )}
          {message && !stage && !account && (
            <p role="status" className="border-b px-section py-3 text-sm text-primary">
              {message}
            </p>
          )}
          {operator ? (
            <section className="p-section">
              <h1 className="mt-5 text-xl font-bold">분리된 운영 테스트</h1>
              <p className="my-3 text-sm text-content-subtle">
                가상 참여자와 테스트 공급자만 제어합니다. 일반 신청 화면에는 이 동작이 없어요.
              </p>
              {!data?.operator && transport === "fixture" ? (
                <Button onClick={() => void action({ kind: "operator" })}>운영 시연 시작</Button>
              ) : (
                <>
                  <select
                    aria-label="운영 테스트 여행"
                    value={selected || ""}
                    onChange={(e) => {
                      setSelected(e.target.value);
                      if (transport === "api")
                        packageApi.detail(e.target.value).then(setDetail).catch(error);
                    }}
                    className="my-4 h-12 w-full rounded-lg border bg-surface px-3"
                  >
                    <option value="">여행 선택</option>
                    {trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                  {t && (
                    <p className="mb-4 text-sm">
                      {stateLabel[t.status]} / {recruitmentLabel(t)} / 차량 정원 {t.capacity}석
                    </p>
                  )}
                  <div className="grid gap-3">
                    {(
                      [
                        ["fill", "테스트 목표 인원 채우기"],
                        ["dispatch", "테스트 배차 확정"],
                        ["fail-dispatch", "배차 실패"],
                        ["deadline", "모집 기한 미달"],
                        ["refund-complete", "테스트 환불 완료 확인"],
                        ...(transport === "fixture"
                          ? [
                              ["pay-others", "다른 테스트 참여자 잔금 납부"],
                              ["finalize", "최종 명단과 좌석 확정"],
                              ["vacancy", "테스트 결원 발생"],
                              ["replace", "빈자리 테스트 보충"],
                              ["expire-balance", "잔금 기한 경과"],
                              ["finalize-below", "기존 가격 운행 승인 후 확정"],
                              ["change-stop", "탑승 거점 변경"],
                              ["invalid-vehicle", "독립 1인석 차량 차단 확인"],
                              ["cancel-event", "행사 취소"],
                            ]
                          : []),
                      ] as [Extract<PackageCommand, { kind: "ops" }>["operation"], string][]
                    ).map(([op, label]) => (
                      <Button
                        key={op}
                        variant="outline"
                        disabled={busy || !selected}
                        onClick={() => void ops(op)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </>
              )}
              <Link href="/" className="mt-8 block text-sm underline">
                일반 화면으로 돌아가기
              </Link>
            </section>
          ) : t ? (
            <>
              <div
                data-testid="festival-hero"
                className="relative mx-page mt-3 h-32 overflow-hidden rounded-xl bg-secondary"
              >
                {t.imageKind !== "photo" && (
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="480px"
                    className="scale-110 object-cover blur-xl"
                  />
                )}
                <Image
                  src={t.image}
                  alt={t.imageAlt}
                  fill
                  sizes="480px"
                  loading="eager"
                  draggable={false}
                  className={t.imageKind === "photo" ? "object-cover" : "object-contain"}
                />
              </div>
              <section className="space-y-3 px-page py-3">
                <PageHeading
                  title={t.title + "에 함께 가요"}
                  description={
                    <>
                      {departureDate(t.outbound)} / 서울 출발
                      <br />
                      {t.location}
                    </>
                  }
                />
                {t.counts && t.target ? (
                  <CountProgress
                    label={recruitmentLabel(t)}
                    current={t.count}
                    total={t.target}
                    description="남녀 정원이 모두 차면 모집을 마감하고 배차를 요청해요."
                  />
                ) : (
                  <Badge variant="pending">{recruitmentLabel(t)}</Badge>
                )}
                <InfoList>
                  <InfoRow label="가는 편 출발">{when(t.outbound, t.time)}</InfoRow>
                  <InfoRow label="오는 편 출발">{when(t.inbound, t.returnTime)}</InfoRow>
                  <InfoRow label="탑승 거점">
                    {t.stops.length ? `${t.stops.length}곳 중 신청 시 선택` : "미정"}
                  </InfoRow>
                  <InfoRow label="왕복 요금">
                    {t.price ? (
                      <>
                        {money(t.price)}
                        <Badge variant="secondary">보증금 {money(DEPOSIT)} 포함</Badge>
                      </>
                    ) : (
                      "미정"
                    )}
                  </InfoRow>
                  <InfoRow label="모집 마감">
                    {t.deadline ? stamp(new Date(t.deadline).toISOString()) : "미정"}
                  </InfoRow>
                  <InfoRow label="참여 조건">
                    {t.ageMin && t.ageMax ? `본인 1명 / 만 ${t.ageMin}~${t.ageMax}세` : "연령 미정"}
                  </InfoRow>
                </InfoList>
                <Notice>
                  <p>
                    혼자 한 자리만 신청해요. 희망 거점은 배차 후 확정돼요. 내 썰매를 제출하고 잔금을
                    내면 좌석을 배정해요.
                  </p>
                </Notice>
                <p className="text-caption text-olive">
                  오는 편 탑승지 {t.returnStop || "미정"}
                  <br />
                  {t.period} / 입장권 별도{t.capacity > 0 && ` / 차량 정원 ${t.capacity}석`}
                </p>
                {t.media && <p className="text-caption text-olive">{t.media.caption}</p>}
                <DomainGuide
                  topic="옆자리 정하는 법"
                  container={frame}
                  className="mt-5 text-sm underline"
                />
              </section>
              {unavailable && (
                <p role="alert" className="px-section text-sm">
                  {transport === "fixture" && data?.guest && blocked
                    ? blocked
                    : t.reason || "현재 신청할 수 없는 일정이에요."}{" "}
                  다른 일정을 선택해 주세요.
                </p>
              )}
              {unavailable && (
                <button
                  className="mx-section mb-4 text-sm underline"
                  onClick={() => nav("explore")}
                >
                  다른 여행 둘러보기
                </button>
              )}
              {footer}
            </>
          ) : tab === "explore" ? (
            <>
              {!trips.length &&
                ((transport === "fixture" && !data) || (transport === "api" && !liveLoaded) ? (
                  <div role="status" className="h-32 bg-secondary motion-safe:animate-pulse">
                    <span className="sr-only">여행을 불러오는 중이에요</span>
                  </div>
                ) : (
                  <p role="status" className="px-section py-8 text-sm text-content-subtle">
                    편성된 여행이 없어요
                  </p>
                ))}
              <section className="px-page pt-2">
                <h1 className="text-xl font-bold text-primary">크리스마스에 어디 갈까요?</h1>
                <label className="my-4 flex h-12 items-center gap-3 rounded-xl border bg-card px-4">
                  <Search className="size-5 text-olive" />
                  <span className="sr-only">여행 검색</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="축제 이름이나 지역, 탑승지로 검색"
                    className="min-w-0 flex-1 text-label"
                  />
                </label>
                <div className="mb-3 flex flex-wrap gap-2">
                  {["전체", "서울", "경기", "인천"].map((item) => (
                    <Button
                      key={item}
                      variant="chip"
                      size="chip"
                      className="flex-1 px-2"
                      aria-pressed={region === item}
                      onClick={() => setRegion(item)}
                    >
                      {item === "전체" ? item : item + " 출발"}
                    </Button>
                  ))}
                </div>
                <div className="mb-2 flex justify-end">
                  <CheckFilter checked={onlyOpen} onCheckedChange={setOnlyOpen} label="모집 중" />
                </div>
                {visible.length ? (
                  <div className="space-y-3">
                    {visible.map((t) => (
                      <MediaCard
                        key={t.id}
                        image={t.image}
                        imageAlt={t.imageAlt}
                        title={t.title}
                        onSelect={() => void open(t.id)}
                        meta={
                          <>
                            {departureDate(t.outbound)} / 서울 출발 /{" "}
                            {t.price ? money(t.price) : "편성 준비 중"}
                          </>
                        }
                        footer={
                          <div className="w-full">
                            <div className="flex items-center justify-between">
                              <span className="text-caption">
                                {t.ageMin && t.ageMax
                                  ? `만 ${t.ageMin}~${t.ageMax}세`
                                  : "연령 미정"}
                              </span>
                              <Badge variant="status">
                                {t.status === "OPEN" && t.count < t.target
                                  ? `모집 중 ${t.count}/${t.target}명`
                                  : tripStatus(t)}
                              </Badge>
                            </div>
                            <p className="mt-1 text-caption text-olive">{recruitmentLabel(t)}</p>
                          </div>
                        }
                      />
                    ))}
                  </div>
                ) : !trips.length ? null : (
                  <div className="px-section py-10">
                    <h2 className="font-bold">조건에 맞는 여행이 없어요</h2>
                    <p className="mt-2 text-sm text-content-subtle">
                      검색 조건을 바꾸거나 다른 겨울 여행을 살펴보세요.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setQuery("");
                        setOnlyOpen(false);
                        setRegion("전체");
                      }}
                    >
                      전체 여행 보기
                    </Button>
                  </div>
                )}
              </section>
              {footer}
            </>
          ) : (
            <section className="bg-background px-page pb-6">
              <div
                className={
                  tab === "journey" && data?.entries.length
                    ? "sr-only"
                    : "my-6 flex items-center justify-between"
                }
              >
                <h1 className="text-xl font-bold">{tab === "tickets" ? "내 탑승권" : "내 여정"}</h1>
                {showModes && tab === "tickets" && (
                  <div className="flex rounded-lg bg-muted p-1">
                    {[false, true].map((value) => (
                      <button
                        key={String(value)}
                        aria-pressed={preview === value}
                        onClick={() => setPreview(value)}
                        className={`rounded-md px-3 py-2 text-xs ${preview === value ? "bg-surface font-bold" : "text-content-subtle"}`}
                      >
                        {value ? "확정 후" : "확정 전"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {tab === "tickets" && preview !== null ? (
                <>
                  <p className="mb-3 text-xs text-content-subtle">
                    화면 미리보기 / 실제 신청과 별개
                  </p>
                  <TicketPreview after={preview} container={frame} />
                  <button className="mt-4 text-sm underline" onClick={() => setPreview(null)}>
                    실제 신청 상태 보기
                  </button>
                </>
              ) : transport === "api" ? (
                <>
                  <LiveJourneys
                    applications={liveEntries}
                    ticket={liveTicket}
                    container={frame}
                    onTicket={async (id) => {
                      try {
                        setLiveTicket(await packageApi.ticket(id));
                        setTab("tickets");
                      } catch (e) {
                        error(e);
                      }
                    }}
                    onBalance={async (id) => {
                      setBusy(true);
                      try {
                        await packageApi.balance(id);
                        await loadLive();
                      } catch (e) {
                        error(e);
                      } finally {
                        setBusy(false);
                      }
                    }}
                    onCancel={async (id) => {
                      if (!confirm("신청을 취소하고 환불을 요청할까요?")) return;
                      try {
                        await packageApi.cancel(id);
                        await loadLive();
                      } catch (e) {
                        error(e);
                      }
                    }}
                    busy={busy}
                  />
                </>
              ) : tab === "tickets" &&
                data?.entries.length &&
                !data.entries.some((e) => e.qr && e.seat) ? (
                <section>
                  <h2>아직 발급된 탑승권이 없어요</h2>
                  <Button className="mt-5" onClick={() => nav("journey")}>
                    내 여정에서 신청 상태 확인
                  </Button>
                </section>
              ) : !data?.entries.length ? (
                <div className="py-8">
                  <p className="font-semibold">아직 신청한 여행이 없어요</p>
                  <p className="mt-3 text-sm text-content-subtle">
                    여행을 고르고 보증금 결제를 체험해 보세요.
                  </p>
                  <Button className="mt-5" onClick={() => nav("explore")}>
                    여행 둘러보기
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {data.entries.map((e) => {
                    const trip = data.trips.find((t) => t.id === e.trip)!;
                    if (tab === "tickets" && (!e.qr || !e.seat)) return null;
                    if (tab === "tickets" && e.qr && e.seat)
                      return (
                        <PersonalTicket
                          key={e.id}
                          trip={trip}
                          seat={e.seat}
                          reference={e.qr}
                          stop={e.stop}
                          container={frame}
                          pairs={trip.pairs}
                          occupied={trip.occupied}
                          seatVisible={seatTrip === trip.id}
                          onSeatChange={(open) => setSeatTrip(open ? trip.id : "")}
                        />
                      );
                    return (
                      <article key={e.id} className="py-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-2xl font-bold text-primary">
                            {e.state !== "ACTIVE"
                              ? e.state === "EXCLUDED"
                                ? "남녀 인원 조정 / 미확정"
                                : "신청 취소"
                              : trip.status === "OPEN"
                                ? "모집 대기 중"
                                : stateLabel[trip.status]}
                          </h2>
                          <span className="rounded-full bg-secondary px-3 py-2 text-caption font-bold text-olive">
                            {e.seat ? "탑승 확정" : e.state === "ACTIVE" ? "본인 1명" : "신청 종료"}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold">{trip.title}</h3>
                        <p className="text-caption text-olive">
                          {departureDate(trip.outbound)} / {e.seat ? "타는 곳" : "희망 거점"}{" "}
                          {e.stop}
                        </p>
                        {sleighEntry(data, trip.id)?.id === e.id && (
                          <section className="mt-4 rounded-2xl border bg-card p-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold">나의 썰매</h3>
                              <Button asChild variant="secondary">
                                <a href={`/sleigh?trip=${encodeURIComponent(trip.id)}`}>
                                  {submitted[e.id] ? "내 썰매 보기" : "내 썰매 꾸미기"}
                                </a>
                              </Button>
                            </div>
                            {submitted[e.id] && (
                              <div className="mt-2 flex justify-center rounded-xl bg-secondary">
                                <div className="w-44">
                                  <Scene config={submitted[e.id] ?? []} />
                                </div>
                              </div>
                            )}
                            <p className="mt-2 text-caption text-olive" role="status">
                              {nextStep(trip, e, Boolean(submitted[e.id]))}
                            </p>
                          </section>
                        )}
                        <section className="my-4 rounded-2xl border bg-card p-3">
                          <div className="flex justify-between">
                            <h3 className="font-bold">신청 현황</h3>
                            <span className="text-sm text-olive">
                              {trip.count}/{trip.target}명
                            </span>
                          </div>
                          {trip.counts && (
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              {(["male", "female"] as const).map((gender) => (
                                <div
                                  key={gender}
                                  className="rounded-xl bg-secondary p-3 text-caption text-olive"
                                >
                                  {gender === "male" ? "남성" : "여성"} 신청
                                  <p className="text-xl font-bold text-pine">
                                    {trip.counts?.[gender]}명
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                          <progress
                            aria-label="모집 인원"
                            value={trip.count}
                            max={trip.target}
                            className="my-2 h-2 w-full progress-count"
                          />
                          <p className="text-sm text-olive">{recruitmentLabel(trip)}</p>
                        </section>
                        <div className="my-4">
                          <JourneySchedule trip={trip} stop={e.stop} />
                          {e.seat && <RudolphRide matched variant="flight" />}
                          {e.state === "EXCLUDED" && (
                            <RudolphRide matched={false} variant="flight" />
                          )}
                        </div>
                        <p className="text-sm">
                          고정 왕복 요금 {money(trip.price)}
                          <br />
                          보증금 {money(DEPOSIT)} 납부 체험 완료
                          <br />
                          잔금 {money(trip.price - DEPOSIT)}{" "}
                          {e.balance === "PAID"
                            ? "납부 체험 완료"
                            : e.balance === "EXPIRED"
                              ? "기한 경과"
                              : "납부 대기"}
                        </p>
                        {e.reason && <p className="mt-3 text-sm">{e.reason}</p>}
                        {e.refund !== "NONE" && (
                          <p className="mt-3 text-sm text-primary">
                            환불{" "}
                            {e.refund === "REQUESTED"
                              ? "요청"
                              : e.refund === "COMPLETED"
                                ? "체험 완료"
                                : "운영 검토 중"}
                            {e.refundAmount !== undefined ? ` / ${money(e.refundAmount)}` : ""}
                          </p>
                        )}
                        {!LOCAL_UI && e.state === "ACTIVE" && trip.status === "OPEN" && (
                          <Button
                            className="mt-4 w-full"
                            disabled={busy}
                            onClick={() =>
                              void action({ kind: "experience", trip: trip.id, step: "fill" })
                            }
                          >
                            모집 완료 체험
                          </Button>
                        )}
                        {!LOCAL_UI &&
                          e.state === "ACTIVE" &&
                          trip.status === "DISPATCH_PENDING" && (
                            <Button
                              className="mt-4 w-full"
                              disabled={busy}
                              onClick={() =>
                                void action({ kind: "experience", trip: trip.id, step: "dispatch" })
                              }
                            >
                              배차 체험
                            </Button>
                          )}
                        {e.state === "ACTIVE" &&
                          trip.status === "CONFIRMED" &&
                          e.balance === "DUE" && (
                            <>
                              <p className="mt-4 text-sm font-semibold">
                                {stamp(new Date(trip.balanceDeadline!).toISOString())}까지 잔금 납부
                                (실제 청구 없음)
                              </p>
                              {!LOCAL_UI && !submitted[e.id] ? (
                                <p className="mt-3 text-sm text-primary">
                                  내 썰매를 꾸미고 제출하면 잔금을 결제할 수 있어요.
                                </p>
                              ) : trip.changedStop && !e.changeAccepted ? (
                                <div className="mt-3">
                                  <p className="text-sm">
                                    탑승지가 {trip.changedStop}로 변경됐어요.
                                  </p>
                                  <Button
                                    className="mt-3"
                                    onClick={() =>
                                      void action({ kind: "accept-change", trip: trip.id })
                                    }
                                  >
                                    변경 거점 확인 및 동의
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  disabled={busy}
                                  className="mt-4 w-full"
                                  onClick={() =>
                                    void action({
                                      kind: "balance",
                                      trip: trip.id,
                                      key: crypto.randomUUID(),
                                      success: true,
                                    })
                                  }
                                >
                                  잔금 {money(trip.price - DEPOSIT)} 결제 체험
                                </Button>
                              )}
                            </>
                          )}
                        {e.state === "ACTIVE" && trip.status === "OPEN" && (
                          <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => {
                              if (confirm("모집 마감 전 신청을 취소하고 환불을 요청할까요?"))
                                void action({ kind: "cancel", trip: trip.id });
                            }}
                          >
                            신청 취소
                          </Button>
                        )}
                        {e.state === "ACTIVE" && !e.qr && (
                          <p className="mt-4 text-caption text-content-subtle">
                            배차와 잔금 납부 후 좌석이 확정되면 탑승권이 발급돼요.
                          </p>
                        )}
                        {e.seat && (
                          <Button className="mt-4" onClick={() => nav("tickets")}>
                            내 탑승권 보기
                          </Button>
                        )}
                        {e.state !== "ACTIVE" && (
                          <button
                            className="mt-5 block text-sm underline"
                            onClick={() => nav("explore")}
                          >
                            다른 여행 둘러보기
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
              {footer}
            </section>
          )}
        </div>
        {t && !operator && !landing && (
          <div className="shrink-0 border-t border-stroke-subtle bg-surface px-section py-3">
            <MobileBottomSheet
              container={frame}
              back={stage === "stop" || stage === "payment" ? () => history.back() : undefined}
              open={!!stage}
              onOpenChange={(open) => {
                if (!open) setStage("");
              }}
              title={
                stage === "guest"
                  ? "비회원 로그인"
                  : stage === "stop"
                    ? "신청하기"
                    : "본인 한 자리 신청"
              }
              description={
                stage === "guest"
                  ? guestDescription
                  : stage === "stop"
                    ? "희망 탑승지를 선택해 주세요."
                    : "결제 체험이며 실제 예약이나 청구는 없어요."
              }
              trigger={
                <Button
                  size="cta"
                  disabled={busy || unavailable}
                  onClick={(e) => {
                    e.preventDefault();
                    void start();
                  }}
                >
                  {mine ? "내 신청 보기" : !unavailable ? "참여하기" : "현재 신청할 수 없어요"}
                </Button>
              }
              footer={
                stage !== "guest" && (
                  <Button
                    disabled={busy || !!blocked || !stop || (stage === "stop" && !agreed)}
                    size="cta"
                    onClick={() => {
                      if (stage === "stop") {
                        if (!readDraft(t.id, data?.user).complete) setStage("studio");
                        else if (!stop) setMessage("탑승 거점을 골라 주세요.");
                        else {
                          setMessage("");
                          setStage("payment");
                        }
                      } else void pay(true);
                    }}
                  >
                    {stage === "payment"
                      ? failedDeposit
                        ? "보증금 결제 다시 시도"
                        : "보증금 10,000원 결제 체험"
                      : "보증금 결제하기"}
                  </Button>
                )
              }
            >
              {stage === "guest" ? (
                guestForm
              ) : stage === "stop" ? (
                <>
                  <h2
                    tabIndex={-1}
                    ref={stageTitle}
                    className="text-xl font-bold text-primary outline-none"
                  >
                    {t.title}에 함께 가요
                  </h2>
                  <p className="mt-1 text-sm text-olive">
                    {departureDate(t.outbound)} / 서울 출발 / 본인 1명
                  </p>
                  <h3 className="mt-3 font-bold">어디에서 탈까요?</h3>
                  <p className="mt-2 text-caption text-olive">
                    확정 위치와 시각은 배차 후 알려 드려요.
                  </p>
                  {blocked && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      {blocked}
                      <Button variant="outline" onClick={() => nav("explore")}>
                        다른 여행 보기
                      </Button>
                    </p>
                  )}
                  <div className="mt-2 space-y-2">
                    {t.stops.map((point) => (
                      <label
                        key={point}
                        className="flex min-h-11 items-center gap-3 rounded-xl border bg-card px-4 text-sm has-checked:border-olive has-checked:shadow-xs"
                      >
                        <input
                          type="radio"
                          name="pickup"
                          className="size-4 accent-olive"
                          value={point}
                          checked={stop === point}
                          onChange={() => setStop(point)}
                        />
                        {point}
                      </label>
                    ))}
                  </div>
                  <h3 className="mt-3 font-bold">결제</h3>
                  <dl className="divide-y text-sm text-olive">
                    <div className="flex justify-between py-2">
                      <dt>보증금 (지금)</dt>
                      <dd>{money(DEPOSIT)}</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt>잔금 (배차 후)</dt>
                      <dd>{money(t.price - DEPOSIT)}</dd>
                    </div>
                  </dl>
                  <div className="rounded-2xl bg-secondary p-4 text-sm">
                    <strong>결제 전에 확인해 주세요</strong>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-caption">
                      <li>왕복 {money(t.price)}에 보증금이 포함돼요.</li>
                      <li>
                        가는 편 {when(t.outbound, t.time)}
                        <br />
                        오는 편 {when(t.inbound, t.returnTime)}
                      </li>
                      <li>보증금 결제 순으로 참여가 확정돼요. 실제 청구는 없어요.</li>
                      <li>결제하면 썰매가 제출돼 수정할 수 없어요.</li>
                      <li>거점 변경 시 동의를 구해요. 배차 실패 시 전액 환불을 요청해요.</li>
                    </ul>
                  </div>
                  <label className="mt-2 flex min-h-11 items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="size-5 accent-olive"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                    />
                    위 내용을 확인했어요
                  </label>
                </>
              ) : (
                <>
                  <h2 tabIndex={-1} ref={stageTitle} className="mb-4 font-bold">
                    {t.title}
                  </h2>
                  <JourneySchedule trip={t} stop={stop} />
                  <dl className="my-5 space-y-3 border-y py-4 text-sm">
                    <div className="flex justify-between">
                      <dt>고정 왕복 요금</dt>
                      <dd className="font-bold">{money(t.price)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>지금 낼 보증금</dt>
                      <dd>{money(DEPOSIT)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>배차 후 낼 잔금</dt>
                      <dd>{money(t.price - DEPOSIT)}</dd>
                    </div>
                  </dl>
                  <p className="text-caption leading-relaxed text-content-subtle">
                    {readDraft(t.id, data?.user).complete &&
                      "결제 성공 시 썰매가 제출되며 이후 수정할 수 없어요. "}
                    보증금은 여행비에 포함돼요. 신청 후 배차와 잔금 납부를 마쳐야 탑승권이 발급돼요.
                  </p>
                  {transport === "fixture" && (
                    <button
                      disabled={busy}
                      className="mt-4 text-sm underline"
                      onClick={() => void pay(false)}
                    >
                      결제 실패 체험
                    </button>
                  )}
                </>
              )}
              {message && (
                <p role="alert" className="mt-4 text-sm text-primary">
                  {message}
                </p>
              )}
            </MobileBottomSheet>
          </div>
        )}
        {!t && (
          <nav
            aria-label="하단 탐색"
            className="grid shrink-0 grid-cols-3 border-t border-stroke-subtle bg-surface pb-safe-bottom"
          >
            {[
              ["explore", "여행 탐색", Compass],
              ["journey", "내 여정", BusFront],
              ["tickets", "탑승권", Ticket],
            ].map(([value, label, Icon]) => {
              const C = Icon as typeof Ticket;
              return (
                <button
                  key={String(value)}
                  onClick={() => {
                    setLanding(false);
                    setPreview(null);
                    nav(String(value));
                  }}
                  aria-current={tab === value ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-caption ${tab === value ? "font-semibold text-primary" : "text-content-subtle"}`}
                >
                  <C className="size-5" />
                  {String(label)}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
function LiveJourneys({
  applications,
  ticket,
  container,
  onTicket,
  onBalance,
  onCancel,
  busy,
}: {
  applications: ApiApplication[];
  ticket: ApiTicket | null;
  container: HTMLElement | null;
  onTicket: (id: string) => void;
  onBalance: (id: string) => void;
  onCancel: (id: string) => void;
  busy: boolean;
}) {
  if (ticket) {
    const f = fromApi({
      id: "ticket",
      title: readableTitle(ticket.festival.title),
      date: ticket.festival.date,
      category: "christmas",
      imageUrl: null,
      departureRegion: "서울",
      fare: null,
      ageMin: 0,
      ageMax: 0,
      joined: 0,
      target: 0,
      capacity: 0,
      status: "confirmed",
      applied: true,
      place: ticket.outbound?.destination,
      outbound: ticket.outbound,
      return: ticket.return,
    });
    f.operator = ticket.contact;
    return (
      <PersonalTicket
        trip={f}
        seat={ticket.seat.number}
        reference={ticket.qr}
        stop={ticket.meetingPoint}
        container={container}
        pairs={[[ticket.seat.number, ticket.mateSeat]]}
        occupied={[ticket.seat.number, ticket.mateSeat]}
      />
    );
  }
  return (
    <div className="divide-y">
      {!applications.length && (
        <p className="py-8 text-sm">
          신청한 여행이 없어요. 여행을 고르고 본인 한 자리를 신청해 주세요.
        </p>
      )}
      {applications.map((e) => (
        <article key={e.applicationId} className="py-5">
          <h2 className="text-lg font-bold">{readableTitle(e.festival.title)}</h2>
          <p className="mt-2 text-sm text-content-subtle">
            {e.festival.date} / {e.stop.name}
          </p>
          {e.festival.outbound && (
            <p className="mt-2 text-sm">
              가는 편 {stamp(e.festival.outbound.departAt)} / {e.festival.outbound.origin}
              <br />
              오는 편 {stamp(e.festival.return?.departAt)} / {e.festival.return?.origin || "미확인"}
            </p>
          )}
          <p className="mt-4 font-semibold">
            {
              {
                recruiting: "모집 중",
                waiting_dispatch: "배차 대기",
                balance_due:
                  e.payment.balance === "paid"
                    ? "잔금 납부 완료 / 좌석 배정 대기"
                    : "잔금 납부 대기",
                ticketed: "탑승 확정",
                cancelled: "신청 취소",
              }[e.status]
            }{" "}
            / {countLabel(e.festival.counts)}
          </p>
          <p className="mt-3 text-sm">보증금 10,000원 납부 체험 완료</p>
          {e.status !== "cancelled" && !e.refund && e.payment.deposit === "paid" && (
            <Button asChild className="mt-4 w-full">
              <a href={`/sleigh?trip=${encodeURIComponent(e.festival.id)}`}>내 썰매 꾸미기</a>
            </Button>
          )}
          {e.status === "balance_due" && (
            <>
              <p className="mt-3 text-sm">
                잔금 {money(e.payment.balanceAmount || 0)} / {stamp(e.payment.balanceDueAt)}까지
              </p>
              <Button
                disabled={busy}
                className="mt-4 w-full"
                onClick={() => onBalance(e.applicationId)}
              >
                {e.payment.balance === "paid" ? "좌석 배정 다시 확인" : "잔금 테스트 결제"}
              </Button>
            </>
          )}
          {e.hasTicket ? (
            <Button className="mt-4" onClick={() => onTicket(e.applicationId)}>
              본인 왕복 탑승권 보기
            </Button>
          ) : (
            e.status !== "cancelled" && (
              <p className="mt-4 text-caption text-content-subtle">
                최종 명단과 좌석 확정 전에는 탑승권을 발급하지 않아요.
              </p>
            )
          )}
          {e.status === "recruiting" && (
            <Button variant="outline" className="mt-4" onClick={() => onCancel(e.applicationId)}>
              신청 취소
            </Button>
          )}
          {e.cancelReason && (
            <p className="mt-3 text-sm">
              {
                {
                  not_enough_people: "모집 목표 미달",
                  dispatch_failed: "차량 확보 또는 행사 운영 취소",
                  balance_expired: "잔금 기한 만료",
                  odd_number: "최종 남녀 인원 조정",
                  user_cancelled: "본인 신청 취소",
                }[e.cancelReason]
              }
            </p>
          )}
          {e.refund && (
            <p className="mt-3 text-sm text-primary">
              환불 {e.refund === "requested" ? "요청" : "체험 완료"}
            </p>
          )}
          {e.refundReview && <p className="mt-3 text-sm">환불 운영 검토 중</p>}
        </article>
      ))}
    </div>
  );
}
