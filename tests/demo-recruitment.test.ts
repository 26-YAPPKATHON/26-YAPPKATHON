import assert from "node:assert/strict";
import test from "node:test";
import { demoRoster } from "../src/domains/winter-shuttle/demo-roster";
import { recruitDemoGuests } from "../src/domains/winter-shuttle/demo-recruitment";
import { packageFixture } from "../src/domains/winter-shuttle/package-fixtures";
import {
  active,
  depositPayment,
  refund,
  tripCounts,
} from "../src/domains/winter-shuttle/package-model";

const fixture = () => packageFixture(Date.parse("2026-12-01"));
test("각 여행의 가상 참가자는 고정되고 미편성과 발권 완료 일정은 보존한다", () => {
  const s = fixture();
  for (const t of s.trips) {
    recruitDemoGuests(s, t);
    assert.deepEqual(tripCounts(s, t), { male: 4, female: 4, limit: 5 });
    assert.deepEqual(
      active(s, t.id).map((e) => e.user),
      demoRoster(t.id).map((r) => r.id),
    );
  }
  assert.equal(new Set(s.people.map((p) => p.id)).size, 8 * s.trips.length);
  const stored = fixture();
  stored.trips[0].stops = [];
  stored.trips[1].status = "ISSUED";
  stored.trips[1].demoOccupied = ["01A", "01B"];
  stored.trips[2].deadline = stored.now;
  const before = structuredClone(stored);
  for (const t of stored.trips) recruitDemoGuests(stored, t);
  assert.deepEqual(stored, before);
});
for (const gender of ["male", "female"] as const) {
  test(gender + " 기존 신청 복원과 모집 완료 시 각각 9명과 10명, 취소 시 8명", () => {
    const s = fixture(),
      t = s.trips[0];
    s.people.push({ id: "me", guest: true, preference: { gender, age: 30 } });
    depositPayment(s, "me", t.id, t.stops[0], "old", true);
    recruitDemoGuests(s, t);
    const restored = structuredClone(s);
    recruitDemoGuests(s, t);
    assert.deepEqual(s, restored);
    assert.equal(active(s, t.id).length, 9);
    assert.equal(tripCounts(s, t)?.[gender], 5);
    refund(s, s.entries[0], "취소", true);
    recruitDemoGuests(s, t);
    assert.deepEqual(tripCounts(s, t), { male: 4, female: 4, limit: 5 });
    const trip = restored.trips[0];
    recruitDemoGuests(restored, trip, gender);
    assert.equal(trip.status, "DISPATCH_PENDING");
    assert.deepEqual(tripCounts(restored, trip), { male: 5, female: 5, limit: 5 });
    assert.deepEqual(
      restored.people
        .slice(1)
        .map((p) => ({ id: p.id, ...p.preference, ornaments: p.demoOrnaments }))
        .sort((a, b) => a.id.localeCompare(b.id)),
      demoRoster(t.id, gender),
    );
  });
}
