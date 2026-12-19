import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CountProgress, InfoList, InfoRow, Notice, PageHeading } from "@/components/noel/content";
import { routes } from "@/lib/routes";
import type { TripDetail, TripStatus } from "../constants";
import { boardingLabel, TripBoardingSection } from "./trip-boarding";

const FALLBACK_IMAGE = "/illustrations/winter-clay-snow.webp";

// 날짜 문자열("2026-12-25")은 시간대 없이 그 날짜 그대로 읽는다.
const fromDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const dayWithWeekday = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone,
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("month")}월 ${get("day")}일 (${get("weekday")})`;
};

/** "12월 25일 (금)" */
const formatVisitDate = (day: string) => dayWithWeekday(fromDay(day), "UTC");

/** "07:30" (한국 시각) */
const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));

/** 버스 시각. 밤 버스처럼 방문일과 날짜가 다르면 "12월 31일 (목) 23:30"으로 날짜도 보여 준다. */
const formatBusTime = (iso: string, visitDate: string | null) => {
  const date = new Date(iso);
  const day = dayWithWeekday(date, "Asia/Seoul");
  return visitDate && formatVisitDate(visitDate) === day
    ? formatTime(iso)
    : `${day} ${formatTime(iso)}`;
};

/** "12.24 ~ 12.27". 해가 바뀌면 연도를 붙인다. */
const formatPeriod = (start: string, end: string) => {
  const [sy, sm, sd] = start.split("-");
  const [ey, em, ed] = end.split("-");
  if (sy !== ey) return `${sy}.${sm}.${sd} ~ ${ey}.${em}.${ed}`;
  if (start === end) return `${sm}.${sd}`;
  return `${sm}.${sd} ~ ${em}.${ed}`;
};

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

const pending = (label: string) => <Badge variant="pending">{label}</Badge>;

const STATUS_LABEL: Record<TripStatus, string> = {
  preparing: "모집 준비 중",
  recruiting: "모집 중",
  closed: "모집 마감",
};

export function TripDetailContent({ trip }: { trip: TripDetail }) {
  const { festival, outbound } = trip;
  const image = trip.image ?? { src: FALLBACK_IMAGE, alt: "" };
  const visit = trip.visitDate ? formatVisitDate(trip.visitDate) : "일정 미정";

  return (
    <div className="flex flex-col gap-5 px-page pt-4 pb-6">
      <div className="relative h-36 w-full overflow-hidden rounded-xl bg-muted">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          sizes="(max-width: 480px) 100vw, 480px"
          unoptimized={image.src.startsWith("http")}
          className="object-cover"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <PageHeading
          title={`${festival.title}에 함께 가요`}
          description={`${visit} · ${trip.departureRegion} 출발`}
          className="break-keep"
        />
        <p className="text-caption break-keep text-muted-foreground">
          {festival.edition} · {festival.region} {festival.venue}
        </p>
      </div>

      {trip.capacity !== null ? (
        <CountProgress
          label={STATUS_LABEL[trip.status]}
          current={trip.joined}
          total={trip.capacity}
          description="최소 인원이 모이면 바로 마감하고 버스를 요청해요"
        />
      ) : trip.status === "preparing" ? (
        <Notice>모집 준비 중이에요. 운영팀이 일정과 인원을 정하면 알려드려요.</Notice>
      ) : (
        <Notice title={STATUS_LABEL[trip.status]}>정원은 아직 정해지지 않았어요.</Notice>
      )}

      <div className="flex flex-col gap-2">
        <InfoList className="border-b">
          <InfoRow label="축제 기간">{formatPeriod(festival.startDate, festival.endDate)}</InfoRow>
          <InfoRow label="버스 출발 시각">
            {outbound.departAt ? formatBusTime(outbound.departAt, trip.visitDate) : "배차 후 확정"}
          </InfoRow>
          {trip.returnDepartAt && (
            <InfoRow label="돌아오는 버스">
              {formatBusTime(trip.returnDepartAt, trip.visitDate)} 축제장 출발
            </InfoRow>
          )}
          <InfoRow label="탑승 거점">{boardingLabel(trip)}</InfoRow>
          <InfoRow label="예상 비용 · 보증금">
            {trip.fare !== null ? won(trip.fare) : pending("비용 미정")}
            <span aria-hidden>·</span>
            <span>보증금 {won(trip.deposit)}</span>
          </InfoRow>
          <InfoRow label="모집 마감">
            {trip.deadlineAt ? deadline(trip.deadlineAt) : pending("기한 미정")}
          </InfoRow>
          <InfoRow label="참여 조건">
            성별 무관 · 만 {trip.ageRange.min}~{trip.ageRange.max}세
          </InfoRow>
        </InfoList>
        <a
          href={festival.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-fit items-center gap-1 self-end text-micro text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          축제 정보 출처
          <ExternalLink className="size-3" aria-hidden />
        </a>
      </div>

      <TripBoardingSection trip={trip} />

      <Notice>
        <p>
          <strong className="font-bold">왕복 여행이에요.</strong> 돌아오는 시각은 신청 전에
          확인하세요. 모두 혼자 신청하고, 승인 없이 결제한 순서로 참여해요.
        </p>
      </Notice>
    </div>
  );
}

/** "12월 20일 (일) 18:00까지" (한국 시각) */
function deadline(iso: string): ReactNode {
  const date = new Date(iso);
  return `${dayWithWeekday(date, "Asia/Seoul")} ${formatTime(iso)}까지`;
}

/** 하단 주요 버튼. 이미 신청했으면 내 신청(JOIN-06), 모집 중이면 썰매 꾸미기로 간다. 그 밖은 비활성. */
export function TripDetailCta({ trip, applied }: { trip: TripDetail; applied: boolean }) {
  if (applied)
    return (
      <Button asChild size="cta">
        <Link href={routes.status(trip.id)}>내 신청 보기</Link>
      </Button>
    );
  if (trip.status === "recruiting")
    return (
      <Button asChild size="cta">
        <Link href={routes.sleigh(trip.id)}>혼자 참여하기</Link>
      </Button>
    );
  return (
    <Button size="cta" disabled>
      {trip.status === "closed" ? "모집이 마감됐어요" : "모집 준비 중이에요"}
    </Button>
  );
}
