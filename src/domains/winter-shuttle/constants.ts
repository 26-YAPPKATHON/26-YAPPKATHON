export const DEMO = { threshold: 8, seed: 7, key: "snowbound-demo-v1" } as const;
export const FESTIVALS = [
  {
    id: "lights",
    title: "별빛이 내리는 크리스마스",
    location: "가평 아침고요수목원",
    date: "2026.12.25 (금)",
    time: "15:00",
    returnTime: "21:00",
    fare: 29000,
    tag: "크리스마스",
    description: "푸른 겨울밤, 정원 가득 켜지는 작은 별들. 돌아오는 길까지 따뜻하게 준비했어요.",
  },
  {
    id: "snow",
    title: "하얀 숲, 겨울의 초대",
    location: "평창 대관령 눈꽃마을",
    date: "2026.12.26 (토)",
    time: "08:30",
    returnTime: "17:00",
    fare: 39000,
    tag: "눈꽃 여행",
    description: "뽀드득 눈 밟는 소리와 새하얀 능선. 하루쯤은 겨울 숲으로 떠나요.",
  },
  {
    id: "market",
    title: "우리들의 윈터 마켓",
    location: "춘천 겨울 호수공원",
    date: "2026.12.27 (일)",
    time: "13:00",
    returnTime: "20:00",
    fare: 24000,
    tag: "겨울 마켓",
    description: "따뜻한 코코아 한 잔, 손으로 만든 선물. 호숫가 작은 마켓에서 만나는 겨울.",
  },
] as const;
export const STOPS = ["잠실역 4번 출구", "합정역 2번 출구", "수원역 3번 출구"] as const;
export const PHASES = ["모집 중", "기준 충족", "기사 연결", "탑승 확정"] as const;
