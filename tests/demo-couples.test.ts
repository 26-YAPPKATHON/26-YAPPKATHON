import assert from "node:assert/strict";
import test from "node:test";
import { demoCouples } from "../src/domains/winter-shuttle/demo-couples";
import { demoSeat } from "../src/domains/winter-shuttle/demo-seat";
import { demoPayment } from "../src/domains/winter-shuttle/demo-payment";
import { packageFixture } from "../src/domains/winter-shuttle/package-fixtures";
import { depositPayment } from "../src/domains/winter-shuttle/package-model";
const config = (id: string) => [{ id, x: 120, y: 140 }];
for (const gender of ["male", "female"] as const) {
  test(gender + " 신청자의 장식만 변경하면 짝이 바뀌며 다섯 쌍 모두 나란히 앉는다", async () => {
    const partners = [];
    for (const id of ["gold-ball", "silver-ball"]) {
      const pairs = demoCouples(gender, 30, config(id))!;
      assert.equal(pairs.length, 5);
      assert.equal(new Set(pairs.flatMap((p) => [p.womanId, p.manId])).size, 10);
      for (const c of pairs) {
        assert.equal(c.womanSeat[0], c.manSeat[0]);
        assert.match(c.womanSeat[1] + c.manSeat[1], /^(AB|DC)$/);
      }
      const mine = pairs.find((c) => c.manId === "me" || c.womanId === "me")!;
      partners.push(gender === "male" ? mine.womanId : mine.manId);
      const result = await demoSeat(gender, 30, config(id));
      assert.deepEqual(result, {
        seat: "0" + (gender === "male" ? mine.manSeat : mine.womanSeat),
        occupied: ["01A", "01B", "01C", "01D", "02A", "02B", "02C", "02D", "03A", "03B"],
      });
    }
    assert.notEqual(partners[0], partners[1]);
  });
}
test("누락되거나 유효하지 않은 제출로 잔금과 발권을 진행할 수 없다", async () => {
  for (const invalid of [
    null,
    [],
    config("invalid"),
    [...config("pinecone"), ...config("pinecone")],
  ])
    assert.equal(await demoSeat("male", 28, invalid), null);
  assert.equal(await demoSeat("unknown", 30, config("pinecone")), null);
  assert.equal(await demoSeat("male", 19, config("pinecone")), null);
  const s = packageFixture(Date.parse("2026-12-01"));
  const t = s.trips[0];
  for (let i = 0; i < 10; i++) {
    const id = String(i);
    s.people.push({
      id,
      guest: i === 0,
      preference: { gender: i < 5 ? "male" : "female", age: 28 },
    });
    depositPayment(s, id, t.id, t.stops[0], crypto.randomUUID(), true);
  }
  t.status = "CONFIRMED";
  t.balanceDeadline = s.now + 86400000;
  const before = structuredClone(s);
  await assert.rejects(demoPayment(s, "0", t.id, crypto.randomUUID(), true), /썰매/);
  assert.deepEqual(s, before);
});
