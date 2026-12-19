import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const base = "http://127.0.0.1:3118";
const seed = JSON.parse(
  execFileSync("pnpm", ["exec", "tsx", "scripts/noel-seed.ts"], {
    encoding: "utf8",
    env: process.env,
  }),
);
const [small, medium, large, draft] = seed.packages;
async function call(path, method = "GET", body, cookie) {
  const response = await fetch(base + "/api/" + path, {
    method,
    headers: {
      Origin: base,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return {
    status: response.status,
    data: await response.json(),
    cookie: response.headers.get("set-cookie")?.split(";")[0],
  };
}
const profile = {
  gender: "none",
  mbti: "E",
  interests: ["사진"],
  avoid: ["any"],
  intro: "축제를 함께 즐겨요",
};
async function user(birthYear = 1998) {
  const r = await call("demo/session", "POST", { birthYear });
  assert.equal(r.status, 200);
  return r.cookie;
}
async function onboard(c) {
  assert.equal((await call("me/profile", "PUT", profile, c)).status, 200);
}
const apply = (p, c, gender = "male") =>
  call(`festivals/${p}/applications`, "POST", { stopId: "stop-seoul", gender }, c);
test("public browsing, filters, missing, protected profile", async () => {
  assert.equal((await call("festivals")).status, 200);
  assert.equal((await call("festivals?category=bad")).status, 400);
  assert.equal((await call("festivals/" + draft)).data.status, "unavailable");
  assert.equal((await call("me/profile")).status, 401);
  assert.equal((await call("festivals/not-a-uuid")).status, 404);
});
test("private onboarding validation and age", async () => {
  const c = await user();
  assert.equal((await call("me/profile", "GET", null, c)).data.profile, null);
  assert.equal((await apply(large, c)).data.error.code, "ONBOARDING_REQUIRED");
  for (const p of [
    { ...profile, mbti: "" },
    { ...profile, mbti: "wrong" },
    { ...profile, avoid: ["any", "e"] },
    { ...profile, intro: "인스타 @hello" },
    { ...profile, interests: ["사진", "사진"] },
  ])
    assert.equal((await call("me/profile", "PUT", p, c)).status, 400);
  await onboard(c);
  assert.equal((await apply(draft, c)).status, 409);
  const old = await user(1950);
  await onboard(old);
  assert.equal((await apply(large, old)).data.error.code, "AGE_NOT_ALLOWED");
});
test("concurrent duplicate deposit, full capacity, auth, ticket and balance replay", async () => {
  const a = await user(),
    b = await user(),
    c = await user();
  await Promise.all([onboard(a), onboard(b), onboard(c)]);
  const dup = await Promise.all(Array.from({ length: 6 }, () => apply(small, a)));
  assert.ok(dup.every((r) => r.status === 201));
  assert.equal(new Set(dup.map((r) => r.data.applicationId)).size, 1);
  const id = dup[0].data.applicationId;
  assert.equal((await apply(small, b)).data.error.code, "FESTIVAL_FULL");
  assert.deepEqual((await call("festivals/" + small)).data.counts, {
    limit: 1,
    male: 1,
    female: 0,
  });
  assert.equal((await call("me/profile", "PUT", { ...profile, gender: "female" }, a)).status, 409);
  const next = await Promise.all([apply(small, b, "female"), apply(small, c, "female")]);
  assert.equal(next.filter((r) => r.status === 201).length, 1);
  assert.equal(next.filter((r) => r.data.error?.code === "FESTIVAL_FULL").length, 1);
  assert.equal((await call(`me/applications/${id}/ticket`, "GET", null, a)).status, 409);
  assert.equal((await call(`me/applications/${id}/ticket`, "GET", null, b)).status, 403);
  assert.equal((await call(`me/applications/${id}`, "DELETE", null, a)).status, 409);
  assert.equal((await call(`me/applications/${id}/balance`, "POST", null, a)).status, 409);
  assert.equal((await call(`demo/festivals/${small}/dispatch`, "POST", null, a)).status, 200);
  const other = next[0].status === 201 ? b : c;
  const otherId = next.find((r) => r.status === 201).data.applicationId;
  for (const [app, cookie] of [
    [id, a],
    [otherId, other],
  ]) {
    assert.equal(
      (
        await call(
          "me/applications/" + app + "/sleigh",
          "POST",
          [{ id: "pinecone", x: 150, y: 150 }],
          cookie,
        )
      ).status,
      200,
    );
  }
  assert.equal(
    (await call("me/applications/" + otherId + "/balance", "POST", null, other)).data.hasTicket,
    false,
  );
  const paid = await Promise.all(
    Array.from({ length: 3 }, () => call(`me/applications/${id}/balance`, "POST", null, a)),
  );
  assert.ok(paid.every((r) => r.status === 200 && r.data.hasTicket));
  const ticket = await call(`me/applications/${id}/ticket`, "GET", null, a);
  assert.equal(ticket.data.tripType, "서울 출발 왕복 패키지");
  assert.ok(ticket.data.return.departAt);
  assert.ok(!JSON.stringify(ticket.data).includes("interests"));
  assert.equal(
    ticket.data.qr,
    (await call(`me/applications/${id}/ticket`, "GET", null, a)).data.qr,
  );
});
test("cancel replay, joined decrement and refund pending", async () => {
  const c = await user();
  await onboard(c);
  const a = await apply(large, c);
  const id = a.data.applicationId;
  for (let i = 0; i < 2; i++) {
    const r = await call(`me/applications/${id}`, "DELETE", null, c);
    assert.equal(r.data.refund, "requested");
    assert.equal(r.data.festival.joined, 0);
    assert.deepEqual(r.data.festival.counts, { limit: 3, male: 0, female: 0 });
  }
  assert.equal((await apply(large, c)).data.error.code, "ALREADY_APPLIED");
});
test("demo fill dispatch and balance", async () => {
  const c = await user();
  await onboard(c);
  const a = await apply(medium, c);
  assert.equal((await call(`demo/festivals/${medium}/dispatch`, "POST", null, c)).status, 409);
  for (let i = 0; i < 2; i++)
    assert.equal(
      (await call(`demo/festivals/${medium}/fill`, "POST", null, c)).data.festival.joined,
      4,
    );
  assert.equal((await call(`demo/festivals/${medium}/dispatch`, "POST", null, c)).status, 200);
  assert.equal(
    (await call(`me/applications/${a.data.applicationId}/balance`, "POST", null, c)).data.error
      .code,
    "SLEIGH_REQUIRED",
  );
});
test("CSRF and invalid JSON", async () => {
  assert.equal(
    (await fetch(base + "/api/demo/session", { method: "POST", body: "{}" })).status,
    403,
  );
  assert.equal(
    (
      await fetch(base + "/api/demo/session", {
        method: "POST",
        headers: { Origin: base },
        body: "invalid",
      })
    ).status,
    400,
  );
});
