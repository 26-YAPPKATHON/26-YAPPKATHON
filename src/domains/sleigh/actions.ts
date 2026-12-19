"use server";
import { validConfig } from "./constants";
export async function submitSleigh(ids: unknown) {
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 3 ||
    !ids.every((id) => typeof id === "string")
  )
    throw Error("잘못된 장식이에요.");
  const config = Array.from(ids, (id, i) => ({ id, x: 130 + i * 70, y: 151 }));
  if (!validConfig(config)) throw Error("잘못된 장식이에요.");
  return { ok: true };
}
