import { findBoardingPoint } from "@/lib/boarding-points";
import type { StatusTrip } from "./constants";

const dayFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  weekday: "short",
});
const timeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "2026-12-25" → "12월 25일 (금)" */
export const formatDay = (day: string) => dayFormat.format(new Date(`${day}T00:00:00+09:00`));

/** ISO → "12월 19일 (토) 17:00" (한국 시각). 읽을 수 없는 값이면 null. */
export function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${dayFormat.format(date)} ${timeFormat.format(date)}`;
}

/** "12월 25일 (금) · 서울 사당 거점" */
export function tripLine(trip: StatusTrip, stopId: string) {
  const point = findBoardingPoint(stopId);
  return [
    trip.visitDate ? formatDay(trip.visitDate) : "일정 미정",
    point ? `${point.region} ${point.name}` : `${trip.departureRegion} 출발`,
  ].join(" · ");
}
