/** Licensed photographs. Place archives are explicitly distinguished from festival scenes. */
export type FestivalMedia = {
  image: string;
  caption: string;
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
};
const photos = new Map<string, FestivalMedia>([
  [
    "해운대 빛축제",
    {
      image: "/festival-media/haeundae.webp",
      caption: "장소 자료사진, 2026년 해운대해수욕장 야경",
      source: "https://commons.wikimedia.org/wiki/File:Haeundae_Beach_at_night,_Busan.jpg",
      author: "VN.NguyenDucDuy",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "광복로 겨울빛 트리축제",
    {
      image: "/festival-media/gwangbok.webp",
      caption: "과거 행사 자료사진, 부산 광복로 크리스마스트리 축제의 조명과 인파",
      source: "https://commons.wikimedia.org/wiki/File:Busan_Christmas_Festival.jpg",
      author: "Appleysj",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "온천천 빛축제",
    {
      image: "/festival-media/oncheon.webp",
      caption: "지역 자료사진, 2015년 부산 온천천에 비친 건물과 하늘",
      source: "https://commons.wikimedia.org/wiki/File:Reflection_in_Busan_Onchonchon_River.jpg",
      author: "Joshua Moon",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "수성빛예술제",
    {
      image: "/festival-media/suseong.webp",
      caption: "장소 자료사진, 2016년 대구 수성못과 물 위의 배",
      source: "https://commons.wikimedia.org/wiki/File:수성못.jpg",
      author: "Daegu City Official",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "간절곶 해맞이",
    {
      image: "/festival-media/ganjeolgot.webp",
      caption: "장소 자료사진, 2018년 여름 울산 간절곶 해안",
      source: "https://commons.wikimedia.org/wiki/File:Ganjeolgot,_Ulsan_on_August_16th,_2018.jpg",
      author: "Choi2451",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "정미년 해맞이 행사 with 주문진 도깨비 불꽃 축제",
    {
      image: "/festival-media/gyeongpo.webp",
      caption: "장소 자료사진, 2008년 강릉 경포해변의 모래사장과 파도",
      source: "https://commons.wikimedia.org/wiki/File:Gyeongpo_Beach.jpg",
      author: "G43",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    },
  ],
  [
    "카운트다운 부산",
    {
      image: "/festival-media/gwangalli.webp",
      caption: "장소 자료사진, 2022년 여름 광안리해수욕장과 광안대교",
      source:
        "https://commons.wikimedia.org/wiki/File:Gwangalli_Beach_and_Gwangan_Bridge_Busan.jpg",
      author: "Masterhatch",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
  [
    "평창송어축제",
    {
      image: "/festival-media/trout.webp",
      caption: "과거 행사 자료사진, 2013년 평창송어축제의 얼음 조형물",
      source: "https://commons.wikimedia.org/wiki/File:Pyeongchang_Trout_Festival_(3).jpg",
      author: "Christian Bolz",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
]);
export function festivalMedia(title: string): FestivalMedia | undefined {
  if (title === "담양 산타축제")
    return {
      image: "/festival-media/damyang-place.webp",
      caption: "장소 자료사진, 담양 메타세쿼이아길 (2011). 축제 현장 사진이 아니에요.",
      source: "https://commons.wikimedia.org/wiki/File:담양_메타세콰이아_길의_겨울.JPG",
      author: "Dalgial",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    };
  if (title === "대관령눈꽃축제")
    return {
      image: "/festival-media/daegwallyeong-2017.webp",
      caption: "과거 행사 자료사진, 2017년 대관령눈꽃축제",
      source:
        "https://commons.wikimedia.org/wiki/File:Daegwallyeong_Snow_Festival_02_(32636659541).jpg",
      author: "Republic of Korea / Jeon Han",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    };
  return photos.get(title);
}
export const fallbackImage = {
  image: "/illustrations/winter-clay.webp",
  imageAlt: "눈 쌓인 전나무와 파란 셔틀 일러스트",
  imageKind: "illustration",
  media: undefined,
};
