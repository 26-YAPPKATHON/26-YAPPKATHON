import test from "node:test";
import assert from "node:assert/strict";
import { packageAction } from "../src/domains/winter-shuttle/package-client";
import { packageFixture } from "../src/domains/winter-shuttle/package-fixtures";
import { depositPayment } from "../src/domains/winter-shuttle/package-model";

test("guest validation, legacy restoration, logout and stale tab isolation", async (t) => {
  const state = packageFixture(Date.parse("2026-12-19T00:00:00Z"));
  const trip = state.trips[0];
  state.people.push({
    id: "legacy",
    preference: { age: 28, gender: "male", interests: ["사진"], ei: "I", avoid: [] },
  });
  depositPayment(state, "legacy", trip.id, trip.stops[0], "fixture-deposit", true);
  let saved = JSON.stringify({ state, session: { user: "legacy" } });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => saved,
      setItem: (_: string, next: string) => {
        saved = next;
      },
    },
  });
  Object.defineProperty(globalThis, "window", { configurable: true, value: new EventTarget() });
  t.after(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
    Reflect.deleteProperty(globalThis, "window");
  });
  const refresh = () => packageAction({ kind: "refresh" });
  const old = await refresh();
  assert.equal(old.view?.entries.length, 1);
  assert.ok(!old.view?.guest);
  const login = { kind: "login", gender: "female", age: 30 } as const;
  for (const age of [NaN, 1.5, 0, -1, 121])
    assert.equal((await packageAction({ ...login, age }, "legacy")).ok, false);
  // @ts-expect-error Runtime callers can send an invalid choice.
  assert.equal((await packageAction({ ...login, gender: "none" }, "legacy")).ok, false);
  const upgraded = await packageAction(login, "legacy");
  assert.equal(upgraded.view?.entries.length, 1);
  assert.deepEqual((await refresh()).view?.preference, { age: 30, gender: "female" });
  assert.equal((await packageAction({ kind: "logout" }, "legacy")).view?.entries.length, 0);
  const next = await packageAction(login);
  assert.ok(next.view?.user && next.view.user !== "legacy");
  assert.equal(next.view.entries.length, 0);
  assert.equal(next.view.operator, false);
  assert.equal((await packageAction({ kind: "logout" }, "legacy")).ok, false);
  assert.equal((await refresh()).view?.user, next.view.user);
});
