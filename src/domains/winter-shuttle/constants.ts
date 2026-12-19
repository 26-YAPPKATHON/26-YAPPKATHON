import { FESTIVAL_INFO } from "./festival-data";
export const GROUP_LIMIT = 28;
/** Local shuttle examples, not an operator schedule. */
const SHUTTLE_EXAMPLES = [
  {
    id: "lights",
    date: "2026.12.25 (금)",
    returnDate: "2026.12.25 (금)",
    time: "08:00",
    arrivalTime: "12:30",
    returnTime: "19:00",
    fare: 49000,
  },
  {
    id: "snow",
    date: "2027.01.30 (토)",
    returnDate: "2027.01.30 (토)",
    time: "07:30",
    arrivalTime: "11:00",
    returnTime: "17:00",
    fare: 39000,
  },
  {
    id: "market",
    date: "2026.12.24 (목)",
    returnDate: "2026.12.24 (목)",
    time: "15:00",
    arrivalTime: "17:00",
    returnTime: "21:00",
    fare: 29000,
  },
] as const;
export type Festival = {
  id: string;
  title: string;
  location: string;
  period: string;
  tag: string;
  image: string;
  imageKind: string;
  imageAlt: string;
  source: string;
  credit: string;
  date: string;
  returnDate?: string;
  time: string;
  arrivalTime: string;
  returnTime: string;
  returnStop?: string;
  pickupStops?: readonly string[];
  fare: number;
  startDate?: string;
  endDate?: string;
  custom?: boolean;
};
export const FESTIVALS: Festival[] = SHUTTLE_EXAMPLES.map((shuttle) => ({
  ...FESTIVAL_INFO[shuttle.id],
  returnStop: FESTIVAL_INFO[shuttle.id].location,
  pickupStops: ["잠실역 4번 출구", "합정역 2번 출구", "서울역 15번 출구"],
  startDate:
    shuttle.id === "snow" ? "2027-01-29" : shuttle.id === "lights" ? "2026-12-24" : "2026-12-18",
  endDate: shuttle.id === "snow" ? "2027-02-09" : "2026-12-25",
  ...shuttle,
}));
export const STOPS = ["잠실역 4번 출구", "합정역 2번 출구", "서울역 15번 출구"] as const;
export const PHASES = ["모집 중", "기사 연결 중", "기사 연결 완료", "배차 확정"] as const;
export const SHUTTLE_DATES: Record<string, readonly string[]> = {
  lights: ["2026.12.25 (금)", "2026.12.24 (목)"],
  snow: ["2027.01.30 (토)", "2027.01.31 (일)"],
  market: ["2026.12.24 (목)", "2026.12.25 (금)"],
} as const;
export const SEAT_ASSIGNMENT = { coach: "1호차", seat: "08A", rows: 7, capacity: 28 } as const;
