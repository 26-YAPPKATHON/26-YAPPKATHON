import { asset } from "./assets";
export type Sticker = { id: string; x: number; y: number };
export type Config = Sticker[];
export const samples: Config[] = [
  ["gold-ball", "pinecone"],
  ["blue-present", "green-bow"],
  ["gingerbread", "silver-ball"],
].map((ids) => ids.map((id, i) => ({ id, x: 155 + 90 * i, y: 150 })));
export function validConfig(v: unknown): v is Config {
  return (
    Array.isArray(v) &&
    v.length >= 1 &&
    v.length <= 3 &&
    v.every(
      (s) =>
        s &&
        !Array.isArray(s) &&
        typeof s === "object" &&
        Object.keys(s).length === 3 &&
        ["id", "x", "y"].every((key) => Object.hasOwn(s, key)) &&
        typeof s.id === "string" &&
        !!asset(s.id) &&
        Number.isFinite(s.x) &&
        s.x >= 30 &&
        s.x <= 370 &&
        Number.isFinite(s.y) &&
        s.y >= 30 &&
        s.y <= 240,
    ) &&
    new Set(v.map((s) => s.id)).size === v.length
  );
}
export function common(a: Config, b: Config) {
  const shared = a.filter((s) => b.some((t) => t.id === s.id)).map((s) => asset(s.id)!.activity);
  return shared.length
    ? `두 분 모두 ‘${shared.join("’, ‘")}’에 관심이 있어요.`
    : "서로 다른 활동을 골랐어요.";
}
