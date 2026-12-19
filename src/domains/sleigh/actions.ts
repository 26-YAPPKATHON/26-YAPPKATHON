"use server";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { validConfig, type Config } from "./constants";
import { demoAdapter } from "./matching";

// Development-only anonymous simulator. Never used to authorize a shuttle operation.
type Row = { config: Config; seen: number; partner?: string };
const memory = globalThis as typeof globalThis & { sleighFixtures?: Map<string, Map<string, Row>> };
export async function simulateTree(trip: string, entry: string, config: Config | null) {
  if (
    process.env.NODE_ENV !== "development" ||
    !/^(localhost|127\.0\.0\.1):3128$/.test((await headers()).get("host") || "")
  )
    throw Error("체험 서버를 사용할 수 없어요.");
  if (
    typeof trip !== "string" ||
    !/^[-a-zA-Z0-9_]{1,80}$/.test(trip) ||
    typeof entry !== "string" ||
    !/^[-a-f0-9]{36}$/.test(entry) ||
    (config !== null && !validConfig(config))
  )
    throw Error("잘못된 체험 값이에요.");
  const rooms = (memory.sleighFixtures ??= new Map<string, Map<string, Row>>());
  const jar = await cookies();
  const key = jar.get("sleigh-room")?.value;
  let browser = jar.get("sleigh-browser")?.value;
  if (!browser || !/^[-a-f0-9]{36}$/.test(browser)) {
    browser = randomUUID();
    jar.set("sleigh-browser", browser, { path: "/sleigh", httpOnly: true, sameSite: "strict" });
  }
  const id = browser + ":" + entry;
  const room = (key && /^[a-f0-9-]{36}$/.test(key) ? key : "default") + ":" + trip;
  if (!rooms.has(room) && rooms.size >= 64) rooms.delete(rooms.keys().next().value!);
  const rows = rooms.get(room) ?? new Map<string, Row>();
  rooms.set(room, rows);
  const now = Date.now();
  for (const [id, row] of rows) {
    if (now - row.seen > 15000) rows.delete(id);
  }
  for (const row of rows.values()) if (row.partner && !rows.has(row.partner)) delete row.partner;
  if (!config) {
    rows.delete(id);
    return null;
  }
  if (!rows.has(id) && rows.size >= 10) throw Error("체험 인원이 가득 찼어요.");
  const me = rows.get(id) ?? { config, seen: now };
  me.seen = now;
  if (!me.partner) me.config = config;
  rows.set(id, me);
  const input = [...rows]
    .filter(([, v]) => !v.partner)
    .map(([id, v]) => ({ id, config: v.config }));
  for (const [a, b] of demoAdapter.pair(input)) {
    rows.get(a)!.partner = b;
    rows.get(b)!.partner = a;
  }
  return {
    people: [...rows.values()].map((v) => ({ config: v.config })),
    partner: rows.get(me.partner ?? "")?.config ?? null,
    config: me.config,
  };
}
