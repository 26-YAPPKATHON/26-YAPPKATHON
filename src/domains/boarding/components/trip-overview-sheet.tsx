import { InfoList, InfoRow } from "@/components/noel/content";
import { findBoardingPoint } from "@/lib/boarding-points";
import type { BoardingPass } from "../constants";
import { formatTicketDate } from "./ticket-card";
import { TicketSheet } from "./ticket-sheet";

/** 여행 개요 시트. 연락처가 정해졌을 때만 문의 링크를 함께 보여 준다. */
export function TripOverviewSheet({
  pass,
  triggerClassName,
}: {
  pass: BoardingPass;
  triggerClassName?: string;
}) {
  const point = findBoardingPoint(pass.boardingPointId);
  const { contact } = pass;
  return (
    <TicketSheet
      label={contact.href ? "여행 개요 · 문의" : "여행 개요"}
      title="여행 개요"
      description={pass.festival.title}
      triggerClassName={triggerClassName}
    >
      <InfoList>
        <InfoRow label="날짜">{formatTicketDate(pass.date)}</InfoRow>
        {pass.departureTime && <InfoRow label="출발 시각">{pass.departureTime}</InfoRow>}
        {point && <InfoRow label="타는 곳">{point.exit}</InfoRow>}
        {pass.festival.place && <InfoRow label="가는 곳">{pass.festival.place}</InfoRow>}
        <InfoRow label="내 자리">
          {pass.coach} {pass.mySeat}
        </InfoRow>
        {contact.href && (
          <InfoRow label="문의">
            <a
              href={contact.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-2"
            >
              {contact.label}
            </a>
          </InfoRow>
        )}
      </InfoList>
    </TicketSheet>
  );
}
