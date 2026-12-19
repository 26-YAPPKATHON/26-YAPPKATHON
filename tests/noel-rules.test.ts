import test from "node:test";
import assert from "node:assert/strict";
import { score, match, type Rider } from "../src/domains/travel/matching";
import { profileInput } from "../src/domains/travel/validation";
const rider = (id: string, year = 1998, mbti = "E", avoid = ["any"]): Rider => ({
  id,
  birthYear: year,
  profile: { gender: "none", mbti, interests: ["사진"], avoid, intro: "축제를 함께 즐겨요" },
});
test("공통 관심사와 나이 E/I 가중치", () => {
  assert.equal(score(rider("a"), rider("b")), 6);
  assert.equal(score(rider("a"), rider("b", 1994, "I")), 4);
  assert.equal(score(rider("a"), rider("b", 1990, "I")), 3);
});
test("한쪽 회피 조건과 5살 경계", () => {
  assert.equal(score(rider("a", 1998, "E", ["age_gap_5"]), rider("b", 1993)), -100);
  assert.notEqual(score(rider("a", 1998, "E", ["age_gap_5"]), rider("b", 1994)), -100);
  assert.equal(score(rider("a", 1998, "E", ["i"]), rider("b", 1998, "I")), -100);
});
test("성별 자기소개 미사용과 미응답 가점 없음", () => {
  const a = rider("a"),
    b = rider("b");
  const before = score(a, b);
  a.profile.gender = "female";
  a.profile.intro = "다른 소개 문장";
  assert.equal(score(a, b), before);
  assert.equal(score(rider("a", 1998, ""), rider("b", 1998, "")), 5);
});
test("탐욕 매칭과 개선 결과는 결정적이고 중복 없음", () => {
  const r = Array.from({ length: 16 }, (_, i) => rider(String(i), 1990 + i, i % 2 ? "E" : "I"));
  const a = match(r);
  assert.deepEqual(a, match(r));
  assert.equal(new Set(a.flat().map((r) => r.id)).size, 16);
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++) {
      const [x, y] = a[i],
        [z, w] = a[j];
      const min = Math.min(score(x, y), score(z, w));
      assert.ok(Math.min(score(x, z), score(y, w)) <= min);
      assert.ok(Math.min(score(x, w), score(y, z)) <= min);
    }
});
test("온보딩 미응답과 잘못된 성향은 다른 필드 문구", () => {
  const p = rider("x").profile;
  let empty = "",
    invalid = "";
  try {
    profileInput({ ...p, mbti: "" });
  } catch (e) {
    empty = (e as { fields: Record<string, string> }).fields.mbti;
  }
  try {
    profileInput({ ...p, mbti: "unknown" });
  } catch (e) {
    invalid = (e as { fields: Record<string, string> }).fields.mbti;
  }
  assert.ok(empty);
  assert.notEqual(empty, invalid);
});
