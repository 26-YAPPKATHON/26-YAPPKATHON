import { isGender, recruitment } from "../../lib/recruitment.mjs";
const randomUUID = () => globalThis.crypto.randomUUID();

export const DEPOSIT = 10000;
export const INTERESTS = [
  "사진",
  "캠핑",
  "러닝",
  "요리",
  "전시",
  "보드게임",
  "등산",
  "산책",
  "자전거",
  "스키",
  "여행",
  "맛집",
  "카페",
  "베이킹",
  "영화",
  "독서",
  "음악",
  "공연",
  "게임",
  "반려동물",
] as const;
export type Preference = {
  age: number;
  interests: string[];
  ei: "E" | "I" | "";
  avoid: string[];
  mbti?: string;
  gender?: string;
  intro?: string;
};
export type Person = { id: string; birthYear?: number; preference?: Preference };
export type TripState = "OPEN" | "DISPATCH_PENDING" | "CONFIRMED" | "ISSUED" | "CANCELLED";
export type Trip = {
  media?: {
    image: string;
    caption: string;
    source: string;
    author: string;
    license: string;
    licenseUrl: string;
  };
  id: string;
  festival: string;
  title: string;
  location: string;
  image: string;
  imageKind: string;
  imageAlt: string;
  source: string;
  credit: string;
  period: string;
  eventStart: string;
  eventEnd: string;
  outbound: string;
  inbound: string;
  time: string;
  returnTime: string;
  returnStop: string;
  stops: string[];
  price: number;
  target: number;
  capacity: number;
  ageMin: number;
  ageMax: number;
  deadline: number;
  status: TripState;
  balanceDeadline?: number;
  pairs: [string, string][];
  confirmedStop?: string;
  changedStop?: string;
  reason?: string;
  replacement: boolean;
  operator: string;
};
export type Participation = {
  gender?: string;
  id: string;
  trip: string;
  user: string;
  stop: string;
  order: number;
  deposit: "PAID";
  balance: "DUE" | "PAID" | "EXPIRED";
  state: "ACTIVE" | "CANCELLED" | "EXCLUDED";
  reason?: string;
  refund: "NONE" | "REQUESTED" | "REVIEW" | "COMPLETED";
  refundAmount?: number;
  seat?: string;
  qr?: string;
  changeAccepted?: boolean;
};
export type Payment = {
  key: string;
  user: string;
  trip: string;
  kind: "DEPOSIT" | "BALANCE";
  amount: number;
  result: "SUCCESS" | "FAILED" | "VOID";
  seq: number;
};
export type PackageState = {
  version: 3;
  now: number;
  trips: Trip[];
  people: Person[];
  entries: Participation[];
  payments: Payment[];
  sequence: number;
};
export const physicalPairs = (): [string, string][] =>
  Array.from(
    { length: 7 },
    (_, row) =>
      [
        [`${String(row + 1).padStart(2, "0")}A`, `${String(row + 1).padStart(2, "0")}B`],
        [`${String(row + 1).padStart(2, "0")}C`, `${String(row + 1).padStart(2, "0")}D`],
      ] as [string, string][],
  ).flat();
export function tripCounts(s: PackageState, t: Trip) {
  const rows = active(s, t.id);
  return recruitment(
    t.target,
    t.capacity,
    rows.length,
    rows.map((e) => e.gender),
  );
}
export const active = (s: PackageState, id: string) =>
  s.entries.filter((e) => e.trip === id && e.state === "ACTIVE");
export function ensure(ok: unknown, text: string): asserts ok {
  if (!ok) throw new Error(text);
}
export function scheduleValid(t: Trip) {
  const start = Date.parse(`${t.outbound}T${t.time}:00+09:00`),
    end = Date.parse(`${t.inbound}T${t.returnTime}:00+09:00`);
  return (
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    end > start &&
    t.outbound >= t.eventStart &&
    t.outbound <= t.eventEnd &&
    !!t.returnStop &&
    t.stops.length > 0
  );
}
export function configurationValid(t: Trip) {
  const seats = t.pairs.flat();
  return (
    Number.isInteger(t.target) &&
    t.target >= 2 &&
    t.target % 2 === 0 &&
    t.target <= t.capacity &&
    t.capacity <= 28 &&
    t.capacity % 2 === 0 &&
    t.capacity === seats.length &&
    new Set(seats).size === seats.length &&
    t.pairs.every(
      ([a, b]) => /^\d{2}[AC]$/.test(a) && b === a.slice(0, 2) + (a.endsWith("A") ? "B" : "D"),
    ) &&
    t.price >= DEPOSIT
  );
}
export function score(a: Preference, b: Preference) {
  const diff = Math.abs(a.age - b.age);
  const avoids = (x: Preference, y: Preference) =>
    (x.avoid.includes("age5") && Math.abs(x.age - y.age) >= 5) ||
    (x.avoid.includes(y.ei) && !!y.ei);
  if (avoids(a, b) || avoids(b, a)) return -100;
  return (
    [...new Set(a.interests)].filter((i) => new Set(b.interests).has(i)).length * 3 +
    (diff <= 3 ? 2 : diff <= 6 ? 1 : 0) +
    (a.ei && a.ei === b.ei ? 1 : 0)
  );
}
export function matchPairs(people: Person[]) {
  ensure(
    people.length % 2 === 0 && people.every((p) => p.preference),
    "최종 명단과 비공개 응답을 확인해 주세요.",
  );
  const edges: { a: Person; b: Person; score: number }[] = [];
  for (let i = 0; i < people.length; i++)
    for (let j = i + 1; j < people.length; j++)
      edges.push({
        a: people[i],
        b: people[j],
        score: score(people[i].preference!, people[j].preference!),
      });
  edges.sort(
    (a, b) => b.score - a.score || a.a.id.localeCompare(b.a.id) || a.b.id.localeCompare(b.b.id),
  );
  const used = new Set<string>(),
    pairs: [Person, Person][] = [];
  for (const e of edges)
    if (!used.has(e.a.id) && !used.has(e.b.id)) {
      pairs.push([e.a, e.b]);
      used.add(e.a.id);
      used.add(e.b.id);
    }
  let changed = true;
  while (changed) {
    changed = false;
    outer: for (let i = 0; i < pairs.length; i++)
      for (let j = i + 1; j < pairs.length; j++) {
        const [a, b] = pairs[i],
          [c, d] = pairs[j];
        const floor = Math.min(
          score(a.preference!, b.preference!),
          score(c.preference!, d.preference!),
        );
        const options: [Person, Person, Person, Person][] = [
          [a, c, b, d],
          [a, d, b, c],
        ];
        options.sort(
          (x, y) =>
            Math.min(
              score(y[0].preference!, y[1].preference!),
              score(y[2].preference!, y[3].preference!),
            ) -
            Math.min(
              score(x[0].preference!, x[1].preference!),
              score(x[2].preference!, x[3].preference!),
            ),
        );
        const [w, x, y, z] = options[0];
        if (
          Math.min(score(w.preference!, x.preference!), score(y.preference!, z.preference!)) > floor
        ) {
          pairs[i] = [w, x];
          pairs[j] = [y, z];
          changed = true;
          break outer;
        }
      }
  }
  return pairs;
}
export function refund(s: PackageState, e: Participation, reason: string, full: boolean) {
  delete e.seat;
  delete e.qr;
  e.state = "CANCELLED";
  e.reason = reason;
  e.refund = full ? "REQUESTED" : "REVIEW";
  e.refundAmount = full
    ? DEPOSIT + (e.balance === "PAID" ? s.trips.find((t) => t.id === e.trip)!.price - DEPOSIT : 0)
    : undefined;
}
export function cancelTrip(s: PackageState, t: Trip, reason: string) {
  t.status = "CANCELLED";
  t.reason = reason;
  t.replacement = false;
  for (const e of active(s, t.id)) refund(s, e, reason, true);
}
export function expire(s: PackageState) {
  for (const t of s.trips) {
    if (t.status === "OPEN" && s.now >= t.deadline) cancelTrip(s, t, "모집 기한 내 목표 인원 미달");
    if (t.status === "CONFIRMED" && t.balanceDeadline && s.now >= t.balanceDeadline) {
      for (const e of active(s, t.id))
        if (e.balance === "DUE") {
          e.balance = "EXPIRED";
          refund(s, e, "잔금 납부 기한 경과", false);
          t.replacement = true;
        }
    }
  }
}
export function depositPayment(
  s: PackageState,
  user: string,
  trip: string,
  stop: string,
  key: string,
  success: boolean,
  quantity = 1,
  selectedGender?: string,
) {
  const prior = s.payments.find((p) => p.key === key);
  if (prior) {
    ensure(
      prior.user === user && prior.trip === trip && prior.kind === "DEPOSIT",
      "다른 결제 요청이에요.",
    );
    return;
  }
  const t = s.trips.find((t) => t.id === trip),
    p = s.people.find((p) => p.id === user);
  ensure(t && p?.preference, "로그인과 비공개 온보딩을 먼저 마쳐 주세요.");
  ensure(quantity === 1, "본인 한 자리만 신청할 수 있어요.");
  ensure(
    !s.entries.some((e) => e.trip === trip && e.user === user),
    "이미 신청한 여행이에요. 내 여정에서 확인해 주세요.",
  );
  ensure(scheduleValid(t) && configurationValid(t), "편성 일정과 차량을 확인 중이에요.");
  ensure(
    t.status === "OPEN" ||
      (t.replacement && (t.status === "DISPATCH_PENDING" || t.status === "CONFIRMED")),
    "일반 모집이 마감됐어요.",
  );
  ensure(
    s.now < (t.replacement ? Date.parse(`${t.outbound}T${t.time}:00+09:00`) : t.deadline),
    "신청 기한이 지났어요.",
  );
  ensure(
    p.preference.age >= t.ageMin && p.preference.age <= t.ageMax,
    `이 여행은 ${t.ageMin}~${t.ageMax}세가 참여할 수 있어요.`,
  );
  ensure(t.stops.includes(stop), "편성된 탑승 거점을 골라 주세요.");
  ensure(active(s, trip).length < t.target, "목표 인원이 모두 모였어요.");
  const gender = isGender(p.preference.gender) ? p.preference.gender : selectedGender;
  ensure(gender === "male" || gender === "female", "본인 성별을 선택해 주세요.");
  const counts = tripCounts(s, t);
  ensure(counts, "성별 모집 현황을 확인 중이에요.");
  ensure(counts[gender] < counts.limit, "해당 성별 모집이 마감됐어요.");
  s.payments.push({
    key,
    user,
    trip,
    kind: "DEPOSIT",
    amount: DEPOSIT,
    result: success ? "SUCCESS" : "FAILED",
    seq: ++s.sequence,
  });
  if (!success) return;
  p.preference.gender = gender;
  s.entries.push({
    id: randomUUID(),
    trip,
    user,
    stop,
    gender,
    order: s.sequence,
    deposit: "PAID",
    balance: "DUE",
    state: "ACTIVE",
    refund: "NONE",
  });
  if (active(s, trip).length === t.target) {
    t.replacement = false;
    if (t.status === "OPEN") t.status = "DISPATCH_PENDING";
  }
}
export function balancePayment(
  s: PackageState,
  user: string,
  trip: string,
  key: string,
  success: boolean,
) {
  const prior = s.payments.find((p) => p.key === key);
  if (prior) {
    ensure(
      prior.user === user && prior.trip === trip && prior.kind === "BALANCE",
      "다른 결제 요청이에요.",
    );
    return;
  }
  const t = s.trips.find((t) => t.id === trip),
    e = active(s, trip).find((e) => e.user === user);
  ensure(t?.status === "CONFIRMED" && e, "배차와 신청 상태를 확인해 주세요.");
  ensure(t.balanceDeadline && s.now < t.balanceDeadline, "잔금 납부 기한이 지났어요.");
  ensure(!t.changedStop || e.changeAccepted, "변경된 탑승 거점을 먼저 확인해 주세요.");
  ensure(e.balance === "DUE", "이미 잔금을 납부했어요.");
  s.payments.push({
    key,
    user,
    trip,
    kind: "BALANCE",
    amount: t.price - DEPOSIT,
    result: success ? "SUCCESS" : "FAILED",
    seq: ++s.sequence,
  });
  if (success) e.balance = "PAID";
}
export function issue(s: PackageState, t: Trip, allowBelow = false) {
  ensure(t.status === "CONFIRMED" && configurationValid(t), "확정된 2+2 차량이 필요해요.");
  const list = active(s, t.id).sort((a, b) => a.order - b.order);
  ensure(
    list.every((e) => e.balance === "PAID"),
    "잔금 납부와 결원 보충을 먼저 확인해 주세요.",
  );
  ensure(!t.changedStop || list.every((e) => e.changeAccepted), "탑승지 변경 동의가 필요해요.");
  const excluded = list.length % 2 ? list[list.length - 1] : undefined;
  const final = excluded ? list.slice(0, -1) : list;
  ensure(
    final.length >= 2 && (final.length >= t.target || allowBelow),
    "목표 미만 인원은 기존 가격 운행 가능 여부를 확인해 주세요.",
  );
  const pairs = matchPairs(final.map((e) => s.people.find((p) => p.id === e.user)!));
  ensure(
    pairs.every(([a, b]) => score(a.preference!, b.preference!) !== -100),
    "피하고 싶은 조합이 남아 있어 발급을 보류했어요. 운영 검토가 필요해요.",
  );
  if (excluded) {
    refund(s, excluded, "결원 보충 후 홀수 최종 신청자 제외", true);
    excluded.state = "EXCLUDED";
  }
  for (let i = 0; i < pairs.length; i++)
    for (let j = 0; j < 2; j++) {
      const e = final.find((e) => e.user === pairs[i][j].id)!;
      e.seat = t.pairs[i][j];
      e.qr = randomUUID();
    }
  t.status = "ISSUED";
  t.replacement = false;
}
