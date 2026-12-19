// 썰매 커플 매칭(장식 id는 src/domains/sleigh/assets.ts와 같다): 성별·나이·썰매 장식만으로 여-남 짝을 정한다. DB를 읽지 않는 순수 함수라 서버와 화면이 같이 쓴다.

export const ORNAMENTS = [
  { id: "green-bow", label: "초록 리본" },
  { id: "blue-present", label: "파란 선물" },
  { id: "pinecone", label: "솔방울" },
  { id: "gold-ball", label: "금색 공" },
  { id: "silver-ball", label: "은색 공" },
  { id: "gingerbread", label: "진저브레드 쿠키" },
] as const;

export type OrnamentId = (typeof ORNAMENTS)[number]["id"];

export const COUPLE_SCORE = {
  perSharedOrnament: 3,
  closeAge: 2,
  closeAgeGap: 3,
  nearAge: 1,
  nearAgeGap: 6,
} as const;

// 모든 짝 조합을 비교하므로 한 썰매의 커플 수는 8쌍(8! = 40,320가지)까지만 받는다.
export const MAX_COUPLES_PER_SLEIGH = 8;

// 시연용 가짜 참가자 장식. 심사위원이 어느 성별이든, 장식을 어떻게 고르든 5쌍 모두 같은 장식이 생긴다.
// 심사위원과 같은 성별은 앞의 4개만 쓴다.
export const DEMO_SEED_ORNAMENTS: Record<Gender, OrnamentId[][]> = {
  female: [
    ["silver-ball", "pinecone", "gingerbread"],
    ["pinecone", "gingerbread"],
    ["gold-ball", "green-bow"],
    ["gold-ball", "gingerbread"],
    ["gold-ball", "blue-present", "pinecone"],
  ],
  male: [
    ["gingerbread", "green-bow"],
    ["blue-present", "gingerbread"],
    ["gold-ball", "gingerbread", "green-bow"],
    ["blue-present", "pinecone"],
    ["silver-ball", "pinecone"],
  ],
};

export type Gender = "female" | "male";

export type Rider = {
  id: string;
  gender: Gender;
  age: number;
  ornaments: string[];
};

export type Couple = {
  womanId: string;
  manId: string;
  score: number;
  commonOrnaments: string[];
  womanSeat: string;
  manSeat: string;
};

export type CoupleResult = {
  couples: Couple[];
  unmatchedIds: string[];
};

export function commonOrnaments(a: Rider, b: Rider): string[] {
  const shared: string[] = [];
  for (const ornament of a.ornaments) {
    if (b.ornaments.includes(ornament) && !shared.includes(ornament)) {
      shared.push(ornament);
    }
  }
  return shared;
}

export function coupleScore(woman: Rider, man: Rider): number {
  let score = commonOrnaments(woman, man).length * COUPLE_SCORE.perSharedOrnament;
  const gap = Math.abs(woman.age - man.age);
  if (gap <= COUPLE_SCORE.closeAgeGap) {
    score += COUPLE_SCORE.closeAge;
  } else if (gap <= COUPLE_SCORE.nearAgeGap) {
    score += COUPLE_SCORE.nearAge;
  }
  return score;
}

// 0..size-1을 늘어놓는 모든 순서를 사전 순으로 만든다.
function allOrders(size: number): number[][] {
  const orders: number[][] = [];
  const current: number[] = [];
  const used: boolean[] = new Array(size).fill(false);

  function visit() {
    if (current.length === size) {
      orders.push([...current]);
      return;
    }
    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      used[i] = true;
      current.push(i);
      visit();
      current.pop();
      used[i] = false;
    }
  }

  visit();
  return orders;
}

// 2+2 좌석에서 커플마다 한 줄의 왼쪽(A·B) 또는 오른쪽(C·D)을 쓴다. 여성이 창가(A·D)에 앉는다.
export function seatsFor(index: number) {
  const row = Math.floor(index / 2) + 1;
  if (index % 2 === 0) {
    return { womanSeat: `${row}A`, manSeat: `${row}B` };
  }
  return { womanSeat: `${row}D`, manSeat: `${row}C` };
}

// riders는 신청 순서대로(먼저 신청한 사람이 앞) 넘긴다.
// 한쪽 성별이 많으면 그쪽의 늦게 신청한 사람이 unmatchedIds로 빠진다.
export function pickCouples(riders: Rider[]): CoupleResult {
  const allWomen = riders.filter((rider) => rider.gender === "female");
  const allMen = riders.filter((rider) => rider.gender === "male");
  const size = Math.min(allWomen.length, allMen.length);
  if (size > MAX_COUPLES_PER_SLEIGH) {
    throw new Error(`한 썰매는 ${MAX_COUPLES_PER_SLEIGH}쌍까지만 매칭합니다.`);
  }

  const women = allWomen.slice(0, size);
  const men = allMen.slice(0, size);
  const unmatchedIds: string[] = [];
  for (const rider of allWomen.slice(size)) unmatchedIds.push(rider.id);
  for (const rider of allMen.slice(size)) unmatchedIds.push(rider.id);

  const scores: number[][] = [];
  const shares: boolean[][] = [];
  for (const woman of women) {
    const scoreRow: number[] = [];
    const shareRow: boolean[] = [];
    for (const man of men) {
      scoreRow.push(coupleScore(woman, man));
      shareRow.push(commonOrnaments(woman, man).length > 0);
    }
    scores.push(scoreRow);
    shares.push(shareRow);
  }

  // 같은 장식 없는 커플이 가장 적은 조합 → 가장 낮은 커플 점수가 가장 높은 조합
  // → 총점이 높은 조합 → 먼저 찾은 조합(신청 순서)
  let bestOrder: number[] = [];
  let bestUnshared = Infinity;
  let bestLowest = -Infinity;
  let bestTotal = -Infinity;
  for (const order of allOrders(size)) {
    let unshared = 0;
    let lowest = Infinity;
    let total = 0;
    for (let w = 0; w < size; w++) {
      const score = scores[w][order[w]];
      if (!shares[w][order[w]]) unshared += 1;
      total += score;
      if (score < lowest) lowest = score;
    }
    let better = false;
    if (unshared !== bestUnshared) {
      better = unshared < bestUnshared;
    } else if (lowest !== bestLowest) {
      better = lowest > bestLowest;
    } else {
      better = total > bestTotal;
    }
    if (better) {
      bestOrder = order;
      bestUnshared = unshared;
      bestLowest = lowest;
      bestTotal = total;
    }
  }

  const couples: Couple[] = [];
  for (let w = 0; w < size; w++) {
    const woman = women[w];
    const man = men[bestOrder[w]];
    couples.push({
      womanId: woman.id,
      manId: man.id,
      score: scores[w][bestOrder[w]],
      commonOrnaments: commonOrnaments(woman, man),
      ...seatsFor(w),
    });
  }
  return { couples, unmatchedIds };
}
