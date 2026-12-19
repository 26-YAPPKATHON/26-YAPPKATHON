import test from "node:test";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3119";
test("production disables every demo and protected route even with forged cookies", async () => {
  for (const path of [
    "demo/session",
    "demo/festivals/00000000-0000-0000-0000-000000000000/fill",
    "demo/festivals/00000000-0000-0000-0000-000000000000/dispatch",
    "demo/festivals/00000000-0000-0000-0000-000000000000/cancel",
    "demo/festivals/00000000-0000-0000-0000-000000000000/refund-complete",
  ]) {
    const r = await fetch(`${base}/api/${path}`, { method: "POST" });
    assert.equal(r.status, 404);
  }
  for (const path of ["me/profile", "me/applications"]) {
    const r = await fetch(`${base}/api/${path}`, { headers: { Cookie: "noel_session=forged" } });
    assert.equal(r.status, 401);
    assert.deepEqual(Object.keys(await r.json()), ["error"]);
  }
});
test("production safely reads legacy columns without migrations and never opens applications", async () => {
  const r = await fetch(`${base}/api/festivals`);
  assert.equal(r.status, 200);
  const { festivals } = await r.json();
  assert.ok(festivals.length > 0);
  assert.ok(festivals.every((p) => p.status === "unavailable" && !p.applied));
  const d = await fetch(`${base}/api/festivals/${festivals[0].id}`);
  assert.equal(d.status, 200);
  assert.equal((await d.json()).ageMin, null);
  const write = await fetch(`${base}/api/festivals/${festivals[0].id}/applications`, {
    method: "POST",
    headers: { Cookie: "noel_session=forged" },
  });
  assert.equal(write.status, 401);
});
