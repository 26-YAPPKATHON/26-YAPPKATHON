import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const url = process.env.DATABASE_URL;
  assert.ok(url, "DATABASE_URL must point to the existing local database");
  const target = new URL(url);
  assert.ok(
    target.hostname === "127.0.0.1" && target.port === "55438" && target.pathname === "/noel_local",
    "Only the isolated existing database is permitted",
  );
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const [{ listen_addresses }] = await db.$queryRaw<
      { listen_addresses: string }[]
    >`SHOW listen_addresses`;
    assert.equal(listen_addresses, "127.0.0.1");
    const counts = {
      festivals: await db.festival.count(),
      packages: await db.travelPackage.count(),
      applications: await db.application.count(),
      sessions: await db.session.count(),
    };
    assert.ok(counts.packages > 0, "Existing seeded trips must remain");
    const session = await db.session.findFirst({
      where: { expiresAt: { gt: new Date() } },
      orderBy: { expiresAt: "asc" },
      include: { account: true },
    });
    assert.ok(
      session,
      "An existing unexpired session is needed to verify continuity; do not reseed",
    );
    const results = [];
    for (const port of [3118, 3108]) {
      const base = `http://127.0.0.1:${port}`;
      const response = await fetch(`${base}/api/festivals`, { signal: AbortSignal.timeout(10000) });
      assert.equal(response.status, 200, `${port} festivals status`);
      const data = await response.json();
      assert.ok(
        Array.isArray(data.festivals) && data.festivals.length >= counts.packages,
        `${port} seeded trip JSON`,
      );
      assert.ok(
        data.festivals.every(
          (p: { id: unknown; title: unknown }) =>
            typeof p.id === "string" && typeof p.title === "string",
        ),
      );
      const profile: Response = await fetch(`${base}/api/me/profile`, {
        headers: { Cookie: `noel_session=${session.token}` },
        signal: AbortSignal.timeout(10000),
      });
      assert.equal(profile.status, 200, `${port} existing session continuity`);
      assert.deepEqual((await profile.json()).profile, session.account.profile);
      results.push({
        port,
        festivals: response.status,
        profile: profile.status,
        trips: data.festivals.length,
      });
    }
    console.log(
      JSON.stringify({
        database: "ready",
        loopbackOnly: true,
        existingSession: "preserved",
        counts,
        endpoints: results,
      }),
    );
  } finally {
    await db.$disconnect();
  }
}
main().catch(() => {
  console.error(
    "Local health check failed: verify loopback DB 55438, API 3118, frontend 3108, generated Prisma Client and an unexpired existing session. No data was initialized.",
  );
  process.exitCode = 1;
});
