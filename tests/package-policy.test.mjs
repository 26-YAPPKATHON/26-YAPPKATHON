import test from "node:test";
import assert from "node:assert/strict";
import {
  active,
  balancePayment,
  cancelTrip,
  configurationValid,
  DEPOSIT,
  depositPayment,
  expire,
  issue,
  matchPairs,
  physicalPairs,
  refund,
  scheduleValid,
  score,
} from "../src/domains/winter-shuttle/package-model.ts";
import {
  apiRequest,
  PackageApiError,
  canApplyLive,
  apiErrorDestination,
} from "../src/domains/winter-shuttle/package-api.ts";
import { localProxyTarget } from "../src/domains/winter-shuttle/local-proxy-policy.ts";
const pref = (age = 28, interests = ["사진", "여행"], ei = "E", avoid = []) => ({
  age,
  interests,
  ei,
  avoid,
});
function setup(target = 2) {
  const s = {
    version: 3,
    now: Date.parse("2026-12-19T00:00:00Z"),
    trips: [
      {
        id: "t",
        festival: "f",
        title: "지역 겨울 축제",
        location: "행사장",
        image: "",
        imageKind: "illustration",
        imageAlt: "",
        source: "",
        credit: "",
        period: "",
        eventStart: "2026-12-24",
        eventEnd: "2026-12-26",
        outbound: "2026-12-25",
        inbound: "2026-12-25",
        time: "08:00",
        returnTime: "19:00",
        returnStop: "행사장",
        stops: ["서울역"],
        price: 40000,
        target,
        capacity: 28,
        ageMin: 20,
        ageMax: 39,
        deadline: Date.parse("2026-12-22T00:00:00Z"),
        status: "OPEN",
        pairs: physicalPairs(),
        replacement: false,
        operator: "테스트 담당",
      },
    ],
    people: [],
    entries: [],
    payments: [],
    sequence: 0,
  };
  return s;
}
function add(s, id, preference = pref()) {
  s.people.push({
    id,
    preference: { gender: s.people.length % 2 ? "female" : "male", ...preference },
  });
  return id;
}
function pay(s, id, key = id + "-deposit") {
  depositPayment(s, id, "t", "서울역", key, true);
}
function ready(s) {
  s.trips[0].status = "CONFIRMED";
  s.trips[0].balanceDeadline = s.now + 86400000;
  for (const e of active(s, "t")) balancePayment(s, e.user, "t", e.user + "-balance", true);
}
test("1 only one applicant per request, never a plus-one", () => {
  const s = setup();
  add(s, "a");
  assert.throws(() => depositPayment(s, "a", "t", "서울역", "two", true, 2));
  assert.equal(active(s, "t").length, 0);
});
test("2 eligibility accepts any gender without an approval step", () => {
  const s = setup();
  add(s, "a");
  pay(s, "a");
  assert.equal(active(s, "t").length, 1);
});
test("3 age and allowed stop are rechecked at payment", () => {
  const s = setup();
  add(s, "a", pref(19));
  assert.throws(() => pay(s, "a"));
  add(s, "b");
  assert.throws(() => depositPayment(s, "b", "t", "집주소", "bad-stop", true));
});
test("4 fixed fare includes deposit and never grows with vacancies", () => {
  const s = setup();
  add(s, "a");
  pay(s, "a");
  assert.equal(s.trips[0].price - DEPOSIT, 30000);
  assert.equal(s.trips[0].price, 40000);
});
test("5 common interests twice, two years and E/E yields 9", () => {
  assert.equal(score(pref(28, ["사진", "캠핑"], "E"), pref(26, ["사진", "캠핑"], "E")), 9);
  assert.equal(score(pref(28, ["사진", "사진"], "E"), pref(26, ["사진"], "E")), 6);
});
test("6 one-sided avoidance at exactly five years overrides all points", () => {
  assert.equal(score(pref(28, ["사진"], "E", ["age5"]), pref(23, ["사진"], "E")), -100);
  assert.equal(score(pref(28, ["사진"], "E"), pref(29, ["사진"], "I", ["E"])), -100);
});
test("7 returning after onboarding does not bypass a newly closed trip", () => {
  const s = setup();
  add(s, "a");
  s.trips[0].status = "DISPATCH_PENDING";
  assert.throws(() => pay(s, "a"));
});
test("8 missing E/I is not inferred or awarded points", () =>
  assert.equal(score(pref(28, ["사진"], ""), pref(28, ["写真"], "")), 2));
test("9 zero initial count and failed payment never adds an applicant", () => {
  const s = setup();
  add(s, "a");
  assert.equal(active(s, "t").length, 0);
  depositPayment(s, "a", "t", "서울역", "failed", false);
  assert.equal(active(s, "t").length, 0);
});
test("10 missing, reversed and out-of-event outbound schedules cannot open payment", () => {
  for (const patch of [{ inbound: "" }, { inbound: "2026-12-24" }, { outbound: "2026-12-27" }]) {
    const s = setup();
    Object.assign(s.trips[0], patch);
    add(s, "a");
    assert.equal(scheduleValid(s.trips[0]), false);
    assert.throws(() => pay(s, "a"));
  }
});
test("11 no registered package means no user-created application", () => {
  const s = setup();
  s.trips = [];
  add(s, "a");
  assert.throws(() => pay(s, "a"));
});
test("12 repeated successful notification and account cannot count twice", () => {
  const s = setup();
  add(s, "a");
  pay(s, "a");
  pay(s, "a");
  assert.equal(s.entries.length, 1);
  assert.equal(s.payments.length, 1);
  assert.throws(() => pay(s, "a", "another"));
});
test("13 reaching target closes below physical capacity without issuing", () => {
  const s = setup();
  for (const id of ["a", "b"]) {
    add(s, id);
    pay(s, id);
  }
  assert.equal(s.trips[0].status, "DISPATCH_PENDING");
  assert.equal(s.trips[0].capacity, 28);
  assert(s.entries.every((e) => !e.qr && !e.seat));
});
test("14 independent or across-aisle seats are not valid adjacent pairs", () => {
  const s = setup();
  s.trips[0].pairs[0] = ["01B", "01C"];
  assert.equal(configurationValid(s.trips[0]), false);
  assert.equal(physicalPairs().length, 14);
});
test("15 odd final payer excluded only at finalization, full refund requested", () => {
  const s = setup(4);
  for (const id of ["a", "b", "c", "d"]) {
    add(s, id);
    pay(s, id);
  }
  refund(s, s.entries[0], "取消", false);
  ready(s);
  assert.throws(() => issue(s, s.trips[0]));
  assert.equal(active(s, "t").length, 3);
  issue(s, s.trips[0], true);
  assert.equal(s.entries.at(-1).state, "EXCLUDED");
  assert.equal(s.entries.at(-1).refundAmount, 40000);
  assert(!s.entries.at(-1).qr);
  assert.equal(s.trips[0].price, 40000);
});
test("16 sequential commits at the last slot cannot exceed target", () => {
  const s = setup();
  for (const id of ["a", "b", "c"]) add(s, id);
  pay(s, "a");
  pay(s, "b");
  assert.throws(() => pay(s, "c"));
  assert.equal(active(s, "t").length, 2);
});
test("17 balance, dispatch and final adjacent seating are all required", () => {
  const s = setup();
  for (const id of ["a", "b"]) {
    add(s, id);
    pay(s, id);
  }
  assert.throws(() => balancePayment(s, "a", "t", "early", true));
  ready(s);
  issue(s, s.trips[0]);
  assert.equal(s.entries[0].seat.slice(0, 2), s.entries[1].seat.slice(0, 2));
  assert.equal(new Set(s.entries.map((e) => e.seat)).size, 2);
  assert(s.entries.every((e) => e.qr && /^[0-9a-f-]{36}$/.test(e.qr) && e.qr !== e.user));
});
test("18 API adapter preserves authentication, owner and field errors", async () => {
  for (const [status, code] of [
    [401, "UNAUTHORIZED"],
    [403, "FORBIDDEN"],
    [400, "INVALID_INPUT"],
  ]) {
    await assert.rejects(
      () =>
        apiRequest(
          "/me/profile",
          {},
          async () =>
            new Response(
              JSON.stringify({ error: { code, message: "확인", fields: { mbti: "필수" } } }),
              { status },
            ),
        ),
      (e) => e instanceof PackageApiError && e.code === code && e.fields.mbti === "필수",
    );
  }
  assert.equal(apiErrorDestination("FORBIDDEN"), "journey");
});
test("19 cancellation distinguishes refund requested from complete", () => {
  const s = setup();
  add(s, "a");
  pay(s, "a");
  cancelTrip(s, s.trips[0], "배차 실패");
  assert.equal(s.entries[0].refund, "REQUESTED");
  assert.equal(s.entries[0].refundAmount, 10000);
  assert(!s.entries[0].qr);
});
test("deadline shortage, expired balance and replacement keep fixed price", () => {
  const s = setup();
  add(s, "a");
  pay(s, "a");
  s.now = s.trips[0].deadline;
  expire(s);
  assert.equal(s.trips[0].status, "CANCELLED");
  const b = setup();
  for (const id of ["a", "b"]) {
    add(b, id);
    pay(b, id);
  }
  b.trips[0].status = "CONFIRMED";
  b.trips[0].balanceDeadline = b.now - 1;
  expire(b);
  assert.equal(b.entries[0].balance, "EXPIRED");
  assert.equal(b.entries[0].refund, "REVIEW");
  assert.equal(b.trips[0].price, 40000);
});
test("two-pair swaps improve the lowest pair from 0 to 4", () => {
  const people = [
    { id: "a", preference: pref(28, ["캠핑", "사진", "요리"], "E") },
    { id: "b", preference: pref(26, ["캠핑", "사진", "러닝"], "E") },
    { id: "c", preference: pref(31, ["러닝", "전시"], "I") },
    { id: "d", preference: pref(24, ["요리", "보드게임"], "E") },
  ];
  const pairs = matchPairs(people);
  assert.equal(Math.min(...pairs.map(([a, b]) => score(a.preference, b.preference))), 4);
});
test("local proxy is disabled in production and rejects forged origins", () => {
  assert.equal(
    localProxyTarget(
      "production",
      "http://127.0.0.1:3118",
      "http://localhost:3108/api/festivals",
      "GET",
      null,
    ),
    null,
  );
  assert.equal(
    localProxyTarget(
      "development",
      "https://example.com",
      "http://localhost:3108/api/festivals",
      "GET",
      null,
    ),
    null,
  );
  assert.throws(() =>
    localProxyTarget(
      "development",
      "http://127.0.0.1:3118",
      "http://localhost:3108/api/demo/session",
      "POST",
      "https://evil.example",
    ),
  );
  assert.equal(
    localProxyTarget(
      "development",
      "http://127.0.0.1:3118",
      "http://localhost:3108/api/demo/session",
      "POST",
      "http://localhost:3108",
    ).hostname,
    "127.0.0.1",
  );
});
test("unavailable or incomplete live packages never enable payment", () => {
  assert.equal(canApplyLive({ status: "unavailable", fare: null }), false);
  assert.equal(
    canApplyLive({
      status: "recruiting",
      fare: 40000,
      target: 2,
      capacity: 8,
      joined: 0,
      stops: [],
      outbound: null,
      return: null,
    }),
    false,
  );
});
test("independent quotas, missing gender, duplicate and cancellation", async () => {
  const { tripCounts } = await import("../src/domains/winter-shuttle/package-model.ts");
  const s = setup();
  add(s, "first");
  add(s, "second", { ...pref(), gender: "male" });
  add(s, "third", { ...pref(), gender: "none" });
  depositPayment(s, "first", "t", "서울역", "first", true, 1, "female");
  assert.deepEqual(tripCounts(s, s.trips[0]), { male: 1, female: 0, limit: 1 });
  assert.throws(() => pay(s, "first"));
  assert.throws(() => pay(s, "second"));
  assert.throws(() => pay(s, "third"));
  refund(s, active(s, "t")[0], "취소", true);
  pay(s, "second");
  depositPayment(s, "third", "t", "서울역", "third", true, 1, "female");
  assert.equal(s.trips[0].status, "DISPATCH_PENDING");
  assert.deepEqual(tripCounts(s, s.trips[0]), { male: 1, female: 1, limit: 1 });
  delete s.entries[1].gender;
  assert.equal(tripCounts(s, s.trips[0]), null);
});
test("no estimated breakdown and bounded equal demo limits", async () => {
  const { recruitment, vacancies } = await import("../src/lib/recruitment.mjs");
  assert.equal(recruitment(null, null, 0, []), null);
  assert.equal(recruitment(30, 30, 0, []), null);
  assert.equal(recruitment(10, 28, 4, []), null);
  assert.deepEqual(vacancies(recruitment(4, 28, 3, ["female", "male", "female"])), ["male"]);
});
test("guest age and gender alone support deposit, balance and seat assignment", () => {
  const s = setup();
  for (const [id, age, gender] of [
    ["first", 20, "female"],
    ["second", 39, "male"],
  ]) {
    add(s, id, { age, gender });
    pay(s, id);
  }
  ready(s);
  issue(s, s.trips[0]);
  assert.equal(s.trips[0].status, "ISSUED");
});
