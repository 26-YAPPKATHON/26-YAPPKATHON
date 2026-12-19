import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { festivalMedia } from "../src/lib/festival-media.ts";

test("등록 행사와 시연 사진은 각각 고유한 파일과 출처를 사용한다", () => {
  const photos = [
    "해운대 빛축제",
    "광복로 겨울빛 트리축제",
    "온천천 빛축제",
    "수성빛예술제",
    "간절곶 해맞이",
    "정미년 해맞이 행사 with 주문진 도깨비 불꽃 축제",
    "카운트다운 부산",
    "평창송어축제",
    "담양 산타축제",
    "대관령눈꽃축제",
  ].map(festivalMedia);
  assert.equal(new Set(photos.map((p) => p.image)).size, photos.length);
  const credits = readFileSync("public/festival-media/LICENSE.md", "utf8");
  for (const photo of photos) {
    assert.match(photo.caption, /자료사진/);
    assert.ok(credits.includes(photo.source));
    assert.ok(credits.includes(photo.licenseUrl));
    assert.equal(readFileSync("public" + photo.image).toString("ascii", 8, 12), "WEBP");
  }
});

test("미확보 행사와 비슷한 이름의 행사에는 다른 사진을 붙이지 않는다", () => {
  for (const title of [
    "천안세계크리스마스축제",
    "울산 성남동 눈꽃축제",
    "대천겨울바다사랑축제",
    "서천 마량진항 해넘이 해돋이 행사",
    "얼음나라화천 산천어축제",
    "담양 겨울 여행",
    "대관령눈꽃축제 인근",
  ])
    assert.equal(festivalMedia(title), undefined);
});
