import assert from "node:assert/strict";
import test from "node:test";
import { validConfig } from "../src/domains/sleigh/constants";
import { samples, demoAdapter, similarity, sampleMatch } from "../src/domains/sleigh/matching";
import { sleighEntry } from "../src/domains/winter-shuttle/sleigh-access";
import type { PackageView } from "../src/domains/winter-shuttle/package-client";

test("신청한 왕복 일정과 유효한 본인 신청만 허용한다", () => {
  const entry = {
    id: "a",
    user: "owner",
    trip: "one",
    deposit: "PAID",
    state: "ACTIVE",
    balance: "DUE",
    refund: "NONE",
  };
  const view = {
    loggedIn: true,
    user: "owner",
    mode: "LOCAL_TEST",
    trips: [
      { id: "one", status: "OPEN" },
      { id: "two", status: "OPEN" },
    ],
    entries: [entry],
  } as PackageView;
  assert.equal(sleighEntry(view, "one")?.id, "a");
  assert.equal(sleighEntry(view, "two"), undefined);
  for (const patch of [
    { loggedIn: false },
    { user: "other" },
    { entries: [] },
    { mode: "API" },
    { trips: [{ id: "one", status: "CANCELLED" }] },
  ]) {
    assert.equal(sleighEntry({ ...view, ...patch } as PackageView, "one"), undefined);
  }
  for (const patch of [
    { state: "CANCELLED" },
    { state: "EXCLUDED" },
    { balance: "EXPIRED" },
    { deposit: "FAILED" },
    { refund: "REQUESTED" },
  ]) {
    assert.equal(
      sleighEntry({ ...view, entries: [{ ...entry, ...patch }] } as PackageView, "one"),
      undefined,
    );
  }
});
test("저장한 선택에 따라 상대가 달라지고 홀수 한 명은 대기한다", () => {
  for (const config of samples) assert.deepEqual(sampleMatch(config, samples).partner, config);
  assert.equal(demoAdapter.pair(samples.map((config, i) => ({ id: String(i), config }))).length, 1);
  assert.equal(
    similarity(
      samples[0],
      samples[0].map((s) => ({ ...s, x: 100 })),
    ),
    1,
  );
  assert.equal(similarity(samples[0], [samples[0][0], samples[1][0]]), 1 / 3);
  assert.ok(!validConfig([]));
  assert.ok(!validConfig([...samples[0], samples[0][0]]));
  assert.ok(!validConfig([{ ...samples[0][0], x: -1 }]));
  assert.ok(!validConfig({ ...samples[0], color: ["mint"] }));
});

test("서버 체험은 등록된 장식의 교집합과 합집합만 비교한다", async () => {
  const { submitSleigh } = await import("../src/domains/sleigh/actions");
  const a = samples[0],
    b = [...a, samples[1][0]];
  assert.equal(similarity(a, b), 2 / 3);
  assert.equal(similarity(b, a), 2 / 3);
  assert.equal(sampleMatch(b, samples).score, 2 / 3);
  assert.deepEqual(await submitSleigh(b.map((s) => s.id)), { ok: true });
  for (const ids of [
    ["gold-ball", "gold-ball"],
    ["star"],
    ["red-sleigh"],
    ["/fake.png"],
    [],
    { score: 1 },
  ])
    await assert.rejects(submitSleigh(ids));
  for (const invalid of [
    [...a, a[0]],
    ...[
      { id: "star" },
      { id: "red-sleigh" },
      { id: "unknown" },
      { src: "/fake.png" },
      { score: 1 },
      { age: 25 },
      { gender: "male" },
    ].map((extra) => [{ ...a[0], ...extra }]),
  ]) {
    await assert.rejects(submitSleigh(invalid));
    assert.throws(() => similarity(invalid, a));
  }
});
