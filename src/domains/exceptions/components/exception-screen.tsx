import Link from "next/link";
import { AppBar, AppFrame, BottomActionBar } from "@/components/noel/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import {
  DEFAULT_EXCEPTION_PARAMS,
  EXCEPTION_REASONS,
  REFUND_LABELS,
  type ExceptionParams,
  type ExceptionReasonKey,
  type RefundStatus,
} from "../constants";
import type { ExceptionTrip } from "../fixtures";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-12-25" → "12.25 (금)" */
function formatTripDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${month}.${String(day).padStart(2, "0")} (${weekday})`;
}

export function ExceptionScreen({
  reason,
  trip,
  params,
  refund = null,
  ctaHref = routes.trips,
}: {
  reason: ExceptionReasonKey;
  trip: ExceptionTrip;
  params?: Partial<ExceptionParams>;
  /** 환불 상태를 아는 경우에만 넘긴다. 없으면 환불 문구를 보여 주지 않는다. */
  refund?: RefundStatus;
  ctaHref?: string;
}) {
  const { title, message } = EXCEPTION_REASONS[reason];

  return (
    <AppFrame>
      <AppBar
        action={
          <Badge variant="status" className="rounded-lg px-3 py-1.5 text-caption">
            예외 상황
          </Badge>
        }
      />
      <main className="flex flex-1 flex-col gap-4 px-page pt-6 pb-5">
        <h1 className="text-title text-primary">{title}</h1>
        <section
          aria-label="여행 정보"
          className="flex flex-col gap-2 rounded-xl border bg-card px-4 py-4 text-pine"
        >
          <p className="text-label font-bold">{trip.title}</p>
          <div className="flex items-center justify-between gap-2 text-body">
            <span>{formatTripDate(trip.date)}</span>
            <span className="font-bold">{trip.departure} 출발</span>
          </div>
        </section>
        <p className="text-body text-olive">
          {message({ ...DEFAULT_EXCEPTION_PARAMS, ...params })}
        </p>
        {refund && <p className="text-body font-semibold text-pine">{REFUND_LABELS[refund]}</p>}
      </main>
      <BottomActionBar>
        <Button asChild variant="pine" size="cta">
          <Link href={ctaHref}>다른 썰매 보기</Link>
        </Button>
      </BottomActionBar>
    </AppFrame>
  );
}
