import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const url = process.env.DATABASE_URL;
if (!url || new URL(url).hostname !== "127.0.0.1" || process.env.NOEL_LOCAL_DEMO !== "1")
  throw new Error("isolated local DB required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const base = "http://127.0.0.1:3118";
async function api(path: string, method = "GET", body?: unknown, cookie?: string) {
  const r = await fetch(`${base}/api/${path}`, {
    method,
    headers: {
      Origin: base,
      ...(cookie ? { Cookie: cookie } : {}),
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return {
    status: r.status,
    data: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
async function setup() {
  const { packages } = JSON.parse(
    execFileSync("pnpm", ["exec", "tsx", "scripts/noel-seed.ts"], {
      encoding: "utf8",
      env: process.env,
    }),
  );
  const s = await api("demo/session", "POST", { birthYear: 1998 });
  await api(
    "me/profile",
    "PUT",
    { gender: "none", mbti: "I", interests: ["사진"], avoid: ["any"], intro: "축제를 함께 즐겨요" },
    s.cookie,
  );
  const a = await api(
    `festivals/${packages[1]}/applications`,
    "POST",
    { stopId: "stop-seoul", gender: "female" },
    s.cookie,
  );
  return { id: packages[1] as string, cookie: s.cookie!, app: a.data.applicationId as string };
}
test("모집 기한 미달은 전액 환불 요청과 취소", async () => {
  const s = await setup();
  await db.travelPackage.update({
    where: { id: s.id },
    data: { recruitmentDeadline: new Date(0) },
  });
  const r = await api("me/applications", "GET", undefined, s.cookie);
  assert.equal(r.data.applications[0].cancelReason, "not_enough_people");
  assert.equal(r.data.applications[0].refund, "requested");
});
test("배차 실패는 별도 취소 사유", async () => {
  const s = await setup();
  await api(`demo/festivals/${s.id}/cancel`, "POST", { reason: "dispatch_failed" }, s.cookie);
  const r = await api("me/applications", "GET", undefined, s.cookie);
  assert.equal(r.data.applications[0].cancelReason, "dispatch_failed");
});
test("잔금 만료 상태는 오류 응답 후에도 저장", async () => {
  const s = await setup();
  await api(`demo/festivals/${s.id}/fill`, "POST", undefined, s.cookie);
  await api(`demo/festivals/${s.id}/dispatch`, "POST", undefined, s.cookie);
  await db.travelPackage.update({ where: { id: s.id }, data: { balanceDueAt: new Date(0) } });
  assert.equal(
    (await api(`me/applications/${s.app}/balance`, "POST", undefined, s.cookie)).status,
    409,
  );
  const a = await db.application.findUniqueOrThrow({ where: { id: s.app } });
  assert.equal(a.cancelReason, "balance_expired");
  assert.equal(a.refund, "requested");
});
test("홀수 대기는 추가 취소나 인원 차감 없이 유지", async () => {
  const s = await setup();
  await api(`demo/festivals/${s.id}/fill`, "POST", undefined, s.cookie);
  await api(`demo/festivals/${s.id}/dispatch`, "POST", undefined, s.cookie);
  const all = await db.application.findMany({
    where: { packageId: s.id },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  await db.application.update({
    where: { id: all[1].id },
    data: { status: "cancelled", cancelReason: "balance_expired", refund: "requested" },
  });
  await db.travelPackage.update({
    where: { id: s.id },
    data: { registeredCount: { decrement: 1 } },
  });
  await api(
    `me/applications/${s.app}/sleigh`,
    "POST",
    [{ id: "pinecone", x: 150, y: 150 }],
    s.cookie,
  );
  const paid = await api(`me/applications/${s.app}/balance`, "POST", undefined, s.cookie);
  assert.equal(paid.data.payment.balance, "paid");
  assert.equal(paid.data.hasTicket, false);
  const last = await db.application.findUniqueOrThrow({ where: { id: all[3].id } });
  assert.equal(last.cancelReason, null);
  assert.equal(last.balancePaid, false);
  assert.equal(last.seat, null);
  const ticketed = await db.application.findMany({
    where: { packageId: s.id, status: "ticketed" },
  });
  assert.equal(ticketed.length, 0);
  assert.equal(
    (await db.travelPackage.findUniqueOrThrow({ where: { id: s.id } })).registeredCount,
    3,
  );
});
test("로컬 환불 완료 이벤트 재시도는 한 번만 처리", async () => {
  const s = await setup();
  await api(`demo/festivals/${s.id}/cancel`, "POST", { reason: "dispatch_failed" }, s.cookie);
  const first = await api(`demo/festivals/${s.id}/refund-complete`, "POST", undefined, s.cookie);
  assert.equal(first.data.completed, 1);
  assert.equal(
    (await api(`demo/festivals/${s.id}/refund-complete`, "POST", undefined, s.cookie)).data
      .completed,
    0,
  );
  assert.equal(
    (await db.application.findUniqueOrThrow({ where: { id: s.app } })).refund,
    "completed",
  );
});
test("마감 후 일반 신청 차단과 명시적인 로컬 결원 보충", async () => {
  const s = await setup();
  await api(`demo/festivals/${s.id}/fill`, "POST", undefined, s.cookie);
  const others = await db.application.findMany({
    where: {
      packageId: s.id,
      account: { profile: { path: ["gender"], equals: "male" } },
      accountId: {
        not: (await db.application.findUniqueOrThrow({ where: { id: s.app } })).accountId,
      },
    },
  });
  await db.application.update({
    where: { id: others[0].id },
    data: { status: "cancelled", cancelReason: "balance_expired", refund: "requested" },
  });
  await db.travelPackage.update({
    where: { id: s.id },
    data: { registeredCount: { decrement: 1 } },
  });
  const u = await api("demo/session", "POST", { birthYear: 1998 });
  await api(
    "me/profile",
    "PUT",
    { gender: "male", mbti: "E", interests: ["전시"], avoid: ["any"], intro: "축제를 함께 즐겨요" },
    u.cookie,
  );
  assert.equal(
    (await api(`festivals/${s.id}/applications`, "POST", { stopId: "stop-seoul" }, u.cookie))
      .status,
    409,
  );
  assert.equal(
    (
      await api(
        `festivals/${s.id}/applications`,
        "POST",
        { stopId: "stop-seoul", replacement: true },
        u.cookie,
      )
    ).status,
    201,
  );
  assert.equal(
    (await db.travelPackage.findUniqueOrThrow({ where: { id: s.id } })).registeredCount,
    4,
  );
});
test.after(async () => db.$disconnect());
