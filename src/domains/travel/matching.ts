import type { Profile } from "./validation";
export type Rider = { id: string; birthYear: number; profile: Profile };
export function score(a: Rider, b: Rider) {
  const gap = Math.abs(a.birthYear - b.birthYear);
  const avoids = (x: Rider, y: Rider) =>
    x.profile.avoid.some(
      (c) =>
        (c === "age_gap_5" && gap >= 5) ||
        (c === "e" && y.profile.mbti.startsWith("E")) ||
        (c === "i" && y.profile.mbti.startsWith("I")),
    );
  if (avoids(a, b) || avoids(b, a)) return -100;
  const ae = a.profile.mbti[0],
    be = b.profile.mbti[0];
  return (
    a.profile.interests.filter((i) => b.profile.interests.includes(i)).length * 3 +
    (gap <= 3 ? 2 : gap <= 6 ? 1 : 0) +
    (ae && ["E", "I"].includes(ae) && ae === be ? 1 : 0)
  );
}
export function match(riders: Rider[]) {
  const edges = riders
    .flatMap((a, i) => riders.slice(i + 1).map((b) => ({ a, b, s: score(a, b) })))
    .sort((a, b) => b.s - a.s || a.a.id.localeCompare(b.a.id) || a.b.id.localeCompare(b.b.id));
  const used = new Set<string>();
  const pairs: [Rider, Rider][] = [];
  for (const { a, b } of edges)
    if (!used.has(a.id) && !used.has(b.id)) {
      pairs.push([a, b]);
      used.add(a.id);
      used.add(b.id);
    }
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < pairs.length; i++)
      for (let j = i + 1; j < pairs.length; j++) {
        const [a, b] = pairs[i],
          [c, d] = pairs[j];
        const floor = Math.min(score(a, b), score(c, d));
        const options: [[Rider, Rider], [Rider, Rider]][] = [
          [
            [a, c],
            [b, d],
          ],
          [
            [a, d],
            [b, c],
          ],
        ];
        const better = options.find((p) => Math.min(score(...p[0]), score(...p[1])) > floor);
        if (better) {
          pairs[i] = better[0];
          pairs[j] = better[1];
          improved = true;
        }
      }
  }
  return pairs;
}
