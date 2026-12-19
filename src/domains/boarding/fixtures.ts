import type { BoardingPass } from "./constants";

// 시연용 예시. 시각, 좌석, 매칭 상대는 실제 배정 결과가 아니다.
// 실제 데이터가 붙으면 queries.ts만 바꾼다.
const sharedPlacement = [
  { id: "blue-present", x: 58, y: 30, size: 24 },
  { id: "green-bow", x: 48, y: 52, size: 27 },
  { id: "silver-ball", x: 33, y: 50, size: 18 },
] as const;

export const BOARDING_FIXTURES: BoardingPass[] = [
  {
    tripId: "imsil",
    status: "issued",
    festival: { title: "임실 산타축제", place: null },
    date: "2026-12-25",
    departureTime: "07:00",
    vehicleNumber: null,
    boardingPoint: { name: "서울 사당 거점", mapUrl: null },
    coach: "1호차",
    mySeat: "01A",
    mateSeat: "01B",
    seatRows: 4,
    me: { alias: "별빛", ornaments: [...sharedPlacement] },
    mate: { alias: "첫눈", ornaments: [...sharedPlacement] },
    sharedOrnaments: ["blue-present", "green-bow", "silver-ball"],
    ticketReference: "NS-IMSIL-1225-01A",
    contact: { label: "운영팀 문의", href: null },
  },
  {
    // 배차 대기: 탑승권과 좌석을 보여 주지 않아야 하는 상태 확인용
    tripId: "pyeongchang",
    status: "dispatch_pending",
    festival: { title: "평창 겨울여행", place: null },
    date: "2026-12-25",
    departureTime: null,
    vehicleNumber: null,
    boardingPoint: { name: "서울 사당 거점", mapUrl: null },
    coach: "1호차",
    mySeat: "01A",
    mateSeat: "01B",
    seatRows: 4,
    me: { alias: "별빛", ornaments: [...sharedPlacement] },
    mate: { alias: "첫눈", ornaments: [...sharedPlacement] },
    sharedOrnaments: [],
    ticketReference: "NS-PYEONG-1225",
    contact: { label: "운영팀 문의", href: null },
  },
];
