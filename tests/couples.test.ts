import test from "node:test";
import assert from "node:assert/strict";
import {
  DEMO_SEED_ORNAMENTS,
  ORNAMENTS,
  coupleScore,
  pickCouples,
  type Gender,
  type Rider,
} from "../src/lib/couples";

function rider(id: string, gender: Gender, age: number, ornaments: string[]): Rider {
  return { id, gender, age, ornaments };
}

test("같은 장식 1개당 3점, 나이 차 0~3살 2점, 4~6살 1점, 7살 이상 0점", () => {
  const woman = rider("w", "female", 28, ["gold-ball", "blue-present"]);
  assert.equal(coupleScore(woman, rider("m", "male", 31, ["gold-ball", "blue-present"])), 8);
  assert.equal(coupleScore(woman, rider("m", "male", 34, ["gold-ball"])), 4);
  assert.equal(coupleScore(woman, rider("m", "male", 35, ["green-bow"])), 0);
});

test("점수 높은 순으로 묶을 때 생기는 공통 장식 없는 커플을 피한다", () => {
  const riders = [
    rider("w1", "female", 28, ["gold-ball", "blue-present"]),
    rider("w2", "female", 28, ["gold-ball"]),
    rider("m1", "male", 28, ["gold-ball", "blue-present"]),
    rider("m2", "male", 28, ["blue-present"]),
  ];
  // 점수 높은 순이면 w1-m1(8점) 다음 w2-m2(2점, 공통 장식 없음)가 된다.
  const { couples } = pickCouples(riders);
  assert.deepEqual(
    couples.map((c) => [c.womanId, c.manId, c.score]),
    [
      ["w1", "m2", 5],
      ["w2", "m1", 5],
    ],
  );
});

test("같은 장식 없는 커플 수를 가장 먼저 줄인다", () => {
  const riders = [
    rider("w1", "female", 28, ["gold-ball"]),
    rider("w2", "female", 34, ["pinecone"]),
    rider("m1", "male", 28, ["silver-ball"]),
    rider("m2", "male", 32, ["gold-ball"]),
  ];
  // 가장 낮은 점수만 보면 같은 장식 없는 2쌍(2점, 2점)을 고르지만, 1쌍(4점, 1점)이 낫다.
  const { couples } = pickCouples(riders);
  assert.deepEqual(
    couples.map((c) => [c.womanId, c.manId, c.score]),
    [
      ["w1", "m2", 4],
      ["w2", "m1", 1],
    ],
  );
});

test("한 사람은 한 번만, 같은 입력이면 같은 결과", () => {
  const riders: Rider[] = [];
  for (let i = 0; i < 5; i++) {
    riders.push(rider(`w${i}`, "female", 24 + i * 3, [ORNAMENTS[i].id]));
    riders.push(rider(`m${i}`, "male", 25 + i * 2, [ORNAMENTS[(i + 2) % 6].id, "gold-ball"]));
  }
  const first = pickCouples(riders);
  assert.deepEqual(pickCouples(riders), first);
  assert.equal(new Set(first.couples.map((c) => c.womanId)).size, 5);
  assert.equal(new Set(first.couples.map((c) => c.manId)).size, 5);
  const seats = first.couples.flatMap((c) => [c.womanSeat, c.manSeat]);
  assert.equal(new Set(seats).size, 10);
});

test("성별 인원이 다르면 많은 쪽의 늦게 신청한 사람이 빠진다", () => {
  const riders = [
    rider("w1", "female", 28, ["gold-ball"]),
    rider("m1", "male", 28, ["gold-ball"]),
    rider("w2", "female", 28, ["gold-ball"]),
    rider("w3", "female", 28, ["gold-ball"]),
    rider("m2", "male", 28, ["gold-ball"]),
  ];
  const { couples, unmatchedIds } = pickCouples(riders);
  assert.equal(couples.length, 2);
  assert.deepEqual(unmatchedIds, ["w3"]);
});

test("시연 시드: 심사위원이 어떤 성별로 어떤 장식을 골라도 5쌍 모두 같은 장식이 있다", () => {
  const ids = ORNAMENTS.map((o) => o.id);
  const picks: string[][] = [];
  for (let a = 0; a < 6; a++) {
    picks.push([ids[a]]);
    for (let b = a + 1; b < 6; b++) {
      picks.push([ids[a], ids[b]]);
      for (let c = b + 1; c < 6; c++) picks.push([ids[a], ids[b], ids[c]]);
    }
  }
  assert.equal(picks.length, 41);

  const genders: Gender[] = ["female", "male"];
  for (const judgeGender of genders) {
    for (const pick of picks) {
      const riders: Rider[] = [];
      for (const gender of genders) {
        const seeds = DEMO_SEED_ORNAMENTS[gender];
        const count = gender === judgeGender ? 4 : 5;
        for (let i = 0; i < count; i++) {
          riders.push(rider(`${gender}-${i}`, gender, 22 + i * 4, seeds[i]));
        }
      }
      riders.push(rider("judge", judgeGender, 30, pick));
      const { couples, unmatchedIds } = pickCouples(riders);
      assert.equal(couples.length, 5);
      assert.deepEqual(unmatchedIds, []);
      for (const couple of couples) {
        assert.ok(couple.commonOrnaments.length >= 1, `${judgeGender} ${pick.join(",")}`);
      }
    }
  }
});
