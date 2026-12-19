import { asset } from "./sleigh-assets";
export type Sticker = { id: string; x: number; y: number };
export type Config = Sticker[];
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
