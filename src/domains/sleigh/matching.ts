import { validConfig, type Config } from "./constants";
export const samples: Config[] = [
  ["gold-ball", "pinecone"],
  ["blue-present", "green-bow"],
  ["gingerbread", "silver-ball"],
].map((ids) => ids.map((id, i) => ({ id, x: 155 + 90 * i, y: 150 })));
export type MatchInput = { id: string; config: Config };
// Replace this adapter when an internal model contract is available. No network or personal data.
export interface MatchingAdapter {
  pair(input: MatchInput[]): [string, string][];
}
export function similarity(a: Config, b: Config) {
  if (!validConfig(a) || !validConfig(b)) throw Error("등록된 장식을 1~3종 선택해 주세요.");
  const left = new Set(a.map((s) => s.id)),
    right = new Set(b.map((s) => s.id));
  const union = new Set([...left, ...right]);
  return union.size ? [...left].filter((id) => right.has(id)).length / union.size : 0;
}
export const demoAdapter: MatchingAdapter = {
  pair(input) {
    const candidates = input
      .flatMap((a, i) =>
        input.slice(i + 1).map((b) => ({
          a: a.id,
          b: b.id,
          score: similarity(a.config, b.config),
        })),
      )
      .sort((a, b) => b.score - a.score || a.a.localeCompare(b.a) || a.b.localeCompare(b.b));
    const used = new Set<string>(),
      pairs: [string, string][] = [];
    for (const p of candidates) {
      if (p.a === p.b || used.has(p.a) || used.has(p.b)) continue;
      used.add(p.a);
      used.add(p.b);
      pairs.push([p.a, p.b]);
    }
    return pairs;
  },
};

export function sampleMatch(config: Config, samples: Config[]) {
  const people = [config, ...samples].map((config, i) => ({ id: String(i), config }));
  const pair = demoAdapter.pair(people).find((p) => p.includes("0"));
  const partner = people.find((p) => p.id !== "0" && pair?.includes(p.id));
  return {
    score: partner ? similarity(config, partner.config) : null,
    partner: partner?.config ?? null,
    config,
  };
}
