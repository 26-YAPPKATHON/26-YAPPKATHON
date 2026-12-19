import { InfoList, InfoRow, Notice, PageHeading, Section } from "@/components/noel/content";
import { Badge } from "@/components/ui/badge";
import { DEPOSIT_KRW, type ApplyTrip } from "../constants";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** "12월 25일 (금)" */
function formatDay(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone,
    month: "long",
    day: "numeric",
    weekday: "short",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  // 실행 환경에 따라 월이 "12" 또는 "12월"로 온다. parseInt로 숫자만 쓴다.
  return `${parseInt(get("month"))}월 ${parseInt(get("day"))}일 (${get("weekday")})`;
}

/** "12월 25일 (금) 21:00" (한국 시각) */
function formatDateTime(iso: string) {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return `${formatDay(date, "Asia/Seoul")} ${time}`;
}

export function ApplyHeading({ trip }: { trip: ApplyTrip }) {
  // 날짜 문자열은 시간대 없이 그 날짜 그대로 읽는다.
  const visit = trip.visitDate ? formatDay(new Date(trip.visitDate), "UTC") : "일정 미정";
  return (
    <PageHeading
      title={`${trip.title}에 함께 가요`}
      description={`${visit} · ${trip.departureRegion} 출발 · 본인 1명`}
      className="px-page pt-4 break-keep"
    />
  );
}

/** 결제 금액과 결제 전 확인 사항 */
export function ApplySummary({ trip }: { trip: ApplyTrip }) {
  return (
    <>
      <Section title="결제" className="gap-1">
        <InfoList className="border-b">
          <InfoRow label="보증금 (지금)">{won(DEPOSIT_KRW)}</InfoRow>
          <InfoRow label="잔금 (출발 확정 후)">
            {trip.fare !== null ? (
              won(Math.max(0, trip.fare - DEPOSIT_KRW))
            ) : (
              <Badge variant="pending">금액 미정</Badge>
            )}
          </InfoRow>
        </InfoList>
        <p className="pt-1 text-micro text-muted-foreground">시연이라 실제로 결제되지 않아요.</p>
      </Section>

      <Notice title="결제 전에 확인해 주세요" className="break-keep">
        <ul className="flex flex-col gap-1">
          <li>결제를 마친 순서대로 참여가 확정돼요.</li>
          <li>옆자리는 고를 수 없고, 출발 확정 뒤 정해져요.</li>
          <li>
            {trip.returnDepartAt ? (
              `돌아오는 버스는 ${formatDateTime(trip.returnDepartAt)}에 출발해요.`
            ) : (
              <>
                돌아오는 버스 출발 시각 <Badge variant="pending">시각 미정</Badge>
              </>
            )}
          </li>
          <li>인원 미달, 배차 실패, 축제 취소 때는 전액 환불해요.</li>
          <li>마감 후 인원이 홀수가 되면 마지막에 결제한 한 명은 탈 수 없어요.</li>
          <li>
            개인 취소 환불 <Badge variant="pending">기준 미정</Badge>
          </li>
        </ul>
      </Notice>
    </>
  );
}
