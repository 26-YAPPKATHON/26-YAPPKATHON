import { MediaCard } from "@/components/noel/media-card";
import { Badge } from "@/components/ui/badge";
import { routes } from "@/lib/routes";
import type { TripSummary } from "../constants";

const FALLBACK_IMAGE = "/illustrations/winter-clay-snow.webp";

/** "2026-12-25" → "12.25 (금)" (한국 날짜 기준) */
function formatVisitDate(day: string) {
  const date = new Date(`${day}T00:00:00+09:00`);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    weekday: "short",
  }).format(date);
  return `${shortDay(day)} (${weekday})`;
}

/** "2026-12-25" → "12.25" */
function shortDay(day: string) {
  const [, m, d] = day.split("-");
  return `${m}.${d}`;
}

function formatPeriod(start: string, end: string) {
  return start === end ? shortDay(start) : `${shortDay(start)}~${shortDay(end)}`;
}

function StatusBadge({ trip }: { trip: TripSummary }) {
  if (trip.status === "recruiting") {
    return (
      <Badge variant="status">
        모집 중{trip.capacity !== null && ` ${trip.joined}/${trip.capacity}명`}
      </Badge>
    );
  }
  if (trip.status === "closed") return <Badge variant="secondary">모집 마감</Badge>;
  return <Badge variant="secondary">편성 준비 중</Badge>;
}

export function TripCard({ trip }: { trip: TripSummary }) {
  const date = trip.visitDate ? formatVisitDate(trip.visitDate) : "일정 미정";
  const fare = trip.fare !== null ? `${trip.fare.toLocaleString("ko-KR")}원` : "요금 미정";

  return (
    <MediaCard
      href={routes.trip(trip.id)}
      image={trip.image?.src ?? FALLBACK_IMAGE}
      imageAlt={trip.image?.alt ?? ""}
      title={trip.festival.title}
      meta={
        <>
          <span className="block">
            {date} {trip.departureRegion} 출발 · {fare}
          </span>
          {!trip.visitDate && (
            <span className="block text-micro">
              축제 기간 {formatPeriod(trip.festival.startDate, trip.festival.endDate)} ·{" "}
              {trip.festival.region}
            </span>
          )}
        </>
      }
      footer={
        <>
          <span className="text-caption text-foreground">
            {trip.ageRange ? `만 ${trip.ageRange.min}~${trip.ageRange.max}세` : "참여 연령 미정"}
          </span>
          <StatusBadge trip={trip} />
        </>
      }
    />
  );
}
