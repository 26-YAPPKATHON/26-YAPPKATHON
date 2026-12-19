import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("existing loopback DB, direct/proxied trips and persisted session are healthy without seeding", () => {
  const result = JSON.parse(
    execFileSync("pnpm", ["exec", "tsx", "scripts/noel-health.ts"], {
      encoding: "utf8",
      env: process.env,
    }),
  );
  assert.equal(result.database, "ready");
  assert.equal(result.loopbackOnly, true);
  assert.equal(result.existingSession, "preserved");
  assert.deepEqual(
    result.endpoints.map((e) => e.port),
    [3118, 3108],
  );
  assert.ok(result.endpoints.every((e) => e.festivals === 200 && e.profile === 200 && e.trips > 0));
});
test("health check refuses a nonlocal database before connecting", () => {
  assert.throws(() =>
    execFileSync("pnpm", ["exec", "tsx", "scripts/noel-health.ts"], {
      encoding: "utf8",
      env: { ...process.env, DATABASE_URL: "postgresql://invalid.example/noel_local" },
      stdio: "pipe",
    }),
  );
});
