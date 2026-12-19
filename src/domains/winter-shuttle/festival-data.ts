/** Official event facts. Shuttle schedules and fares live separately in constants.ts. */
export const FESTIVAL_INFO = {
  lights: {
    title: "담양 산타축제",
    location: "담양 메타세쿼이아랜드",
    period: "2026.12.24 ~ 12.25",
    tag: "크리스마스",
    image: "/illustrations/winter-clay.webp",
    imageKind: "illustration",
    imageAlt: "눈 쌓인 전나무와 파란 셔틀 자체 일러스트",
    source:
      "https://www.damyang.go.kr/board/detail?boardId=BBS_0000001&contentsSid=1&dataSid=822333&domainId=DOM_0000001&menuCd=DOM_000000190001001000",
    credit: "행사 정보: 담양군 / 이미지: 눈길 자체 생성",
  },
  snow: {
    title: "대관령눈꽃축제",
    location: "평창 대관령면 대관령로 135-9",
    period: "2027.01.29 ~ 02.09",
    tag: "눈꽃 여행",
    image: "/illustrations/winter-clay-snow.webp",
    imageKind: "illustration",
    imageAlt: "눈 덮인 산과 파란 셔틀 자체 일러스트",
    source: "https://www.snowfestival.net/",
    credit: "행사 정보: 대관령눈꽃축제위원회 / 이미지: 눈길 자체 생성",
  },
  market: {
    title: "천안세계크리스마스축제",
    location: "천안삼거리공원 선큰광장",
    period: "2026.12.18 ~ 12.25",
    tag: "겨울 마켓",
    image: "/illustrations/winter-clay-market.webp",
    imageKind: "illustration",
    imageAlt: "겨울 마켓과 파란 셔틀 자체 일러스트",
    source: "https://cheonanchurch.net/christmas-festival",
    credit: "행사 정보: 천안세계크리스마스축제조직위원회 / 이미지: 눈길 자체 생성",
  },
} as const;
