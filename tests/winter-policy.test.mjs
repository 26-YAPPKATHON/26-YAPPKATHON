import test from "node:test";
import assert from "node:assert/strict";
import {
  rangeError,
  closePlan,
  shareFor,
  priceEstimate,
} from "../src/domains/winter-shuttle/policy.ts";

test("closing keeps an odd final applicant unconfirmed and respects minimum", () => {
  assert.deepEqual(closePlan(13, 10, 16), { confirmed: 12, excluded: 1, allowed: true, error: "" });
  assert.equal(closePlan(10, 10, 16).confirmed, 10);
  assert.equal(closePlan(11, 11, 16).allowed, false);
  assert.equal(closePlan(17, 10, 16).allowed, false);
});
test("ranges must contain an even final count and cannot exceed 28", () => {
  for (const [min, max] of [
    [0, 16],
    [17, 16],
    [10, 29],
    [11, 11],
    [10.5, 16],
  ])
    assert.notEqual(rangeError(min, max), "");
  for (const [min, max] of [
    [10, 16],
    [11, 12],
    [1, 2],
    [28, 28],
  ])
    assert.equal(rangeError(min, max), "");
});
test("rounding by applicant order adds to the exact total and excludes later orders", () => {
  for (const total of [348000, 588001, 600005])
    for (const count of [10, 12, 16, 28]) {
      const shares = Array.from({ length: count }, (_, i) => shareFor(total, count, i + 1));
      assert.equal(
        shares.reduce((a, b) => a + b, 0),
        total,
      );
      assert(Math.max(...shares) - Math.min(...shares) <= 1);
      assert.equal(shareFor(total, count, count + 1), 0);
    }
});
test("estimate weights each eligible even count equally and rounds only the final display", () => {
  assert.deepEqual(priceEstimate(600000, 10, 16), {
    average: 47589,
    low: 37500,
    high: 60000,
    count: 4,
  });
  assert.deepEqual(priceEstimate(600000, 11, 12), {
    average: 50000,
    low: 50000,
    high: 50000,
    count: 1,
  });
  assert.equal(priceEstimate(0, 10, 16), null);
  assert.equal(priceEstimate(600000, 11, 11), null);
});

test("round trips require both legs and a later return, including overnight", async () => {
  const { roundTripError } = await import("../src/domains/winter-shuttle/trip-utils.ts");
  assert.equal(roundTripError("2026.12.25 (금)", "08:00", "2026.12.25 (금)", "19:00"), "");
  assert.equal(roundTripError("2026.12.25 (금)", "23:00", "2026.12.26 (토)", "01:00"), "");
  for (const [day, clock] of [
    ["", "19:00"],
    ["2026.12.25 (금)", ""],
    ["2026.12.24 (목)", "19:00"],
    ["2026.12.25 (금)", "07:00"],
  ])
    assert.notEqual(roundTripError("2026.12.25 (금)", "08:00", day, clock), "");
});
