import Scene from "@/components/sleigh/scene";
import { CountProgress, InfoList, InfoRow, Notice, Section } from "@/components/noel/content";
import { Badge } from "@/components/ui/badge";
import { findBoardingPoint } from "@/lib/boarding-points";
import type { MyApplication } from "@/lib/my-application";
import { asset } from "@/lib/sleigh-assets";
import { PHASE_COPY, type StatusTrip } from "../constants";
import { formatDateTime, tripLine } from "../format";
import { CancelApplication } from "./cancel-application";

const CARD = "rounded-xl border bg-card p-4 shadow-card";

export function TripStatus({
  trip,
  application,
}: {
  trip: StatusTrip;
  application: MyApplication;
}) {
  const copy = PHASE_COPY[trip.phase];
  const stop = findBoardingPoint(application.stopId);
  const appliedAt = formatDateTime(application.appliedAt);
  const deadline = trip.deadlineAt && formatDateTime(trip.deadlineAt);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-title text-primary">{copy.title}</h1>
        <Badge variant="status" className="px-2.5 py-1">
          신청 완료
        </Badge>
      </div>
      <div className="flex flex-col gap-0.5 break-keep">
        <h2 className="text-label font-bold">{trip.title}</h2>
        <p className="text-caption text-muted-foreground">{tripLine(trip, application.stopId)}</p>
      </div>

      <div className={CARD}>
        <Section title="우리 파티의 썰매">
          <figure className="flex flex-col gap-2">
            <div className="rounded-md bg-pine p-2">
              <Scene config={application.sleigh} />
            </div>
            <figcaption className="flex items-center justify-center gap-2 text-caption">
              <span className="shrink-0 rounded-sm bg-wine-soft px-1.5 text-micro font-semibold text-primary">
                내 썰매
              </span>
              {application.sleigh.map((s) => asset(s.id)?.name).join(" · ")}
            </figcaption>
          </figure>
          <p className="text-caption break-keep text-muted-foreground">
            인원이 모이면 다른 참가자의 썰매도 여기에 보여요.
          </p>
        </Section>
      </div>

      <Section title="신청 현황">
        {trip.capacity !== null ? (
          <CountProgress
            label="신청 인원"
            current={trip.registered}
            total={trip.capacity}
            description={trip.target !== null && `출발하려면 ${trip.target}명이 모여야 해요.`}
          />
        ) : (
          <Notice>정원은 아직 정해지지 않았어요. 지금까지 {trip.registered}명이 신청했어요.</Notice>
        )}
        {/* 신청 테이블이 없어 내 신청은 쿠키에만 있고 registered_count에 더해지지 않는다 */}
        <p className="text-micro break-keep text-muted-foreground">
          운영팀이 집계한 인원이에요. 내 신청은 아직 이 숫자에 들어 있지 않아요.
        </p>
      </Section>

      <Section title="내 신청 정보">
        <InfoList className="border-y">
          <InfoRow label="탑승 거점">
            {stop ? `${stop.name} · ${stop.exit}` : <Badge variant="pending">거점 미정</Badge>}
          </InfoRow>
          <InfoRow label="보증금 (시연 결제)">
            {application.depositKrw.toLocaleString("ko-KR")}원
          </InfoRow>
          <InfoRow label="신청 시각">{appliedAt ?? "확인할 수 없어요"}</InfoRow>
          <InfoRow label="모집 마감">
            {deadline ? `${deadline}까지` : <Badge variant="pending">기한 미정</Badge>}
          </InfoRow>
        </InfoList>
      </Section>

      <p className="text-caption break-keep text-muted-foreground">{copy.description}</p>
      <CancelApplication tripId={trip.id} title={trip.title} />
    </>
  );
}
