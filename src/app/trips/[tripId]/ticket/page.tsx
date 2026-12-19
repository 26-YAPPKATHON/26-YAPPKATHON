import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, TicketX } from "lucide-react";
import { AppBar, AppFrame } from "@/components/noel/app-shell";
import { Button } from "@/components/ui/button";
import type { BoardingPass, BoardingStatus } from "@/domains/boarding/constants";
import { BoardingPointSheet } from "@/domains/boarding/components/boarding-point-sheet";
import { TicketCard } from "@/domains/boarding/components/ticket-card";
import { getBoardingPass } from "@/domains/boarding/queries";
import { findBoardingPoint } from "@/lib/boarding-points";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "탑승권 | Noël, Solo" };

export default async function TicketPage({ params }: PageProps<"/trips/[tripId]/ticket">) {
  const { tripId } = await params;
  const pass = await getBoardingPass(tripId);
  if (!pass) notFound();

  if (pass.status !== "issued") return <NotIssued pass={pass} />;

  const point = findBoardingPoint(pass.boardingPointId);
  const seatHref = routes.seat(pass.tripId);

  return (
    <AppFrame className="bg-ticket">
      <AppBar title="탑승권" backHref={seatHref} />
      <main className="flex flex-col gap-3 px-page pt-3.5 pb-4.5">
        <TicketCard pass={pass} />

        <Link
          href={seatHref}
          className="flex items-center gap-3.5 rounded-md bg-primary px-4.5 py-2.5 text-primary-foreground hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <span className="flex flex-1 flex-col">
            <span className="text-body">옆자리 {pass.mateSeat}에도 한 분이 타요</span>
            <span className="text-lg font-bold">좌석 배정 결과 보기</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-5.5" />
        </Link>

        <div className="grid grid-cols-2 gap-2.5">
          {point ? (
            <BoardingPointSheet point={point} triggerClassName={outlineClass} />
          ) : (
            <OutlineLink href={null}>타는 곳 지도</OutlineLink>
          )}
          <OutlineLink href={pass.contact.href}>여행 개요 · 문의</OutlineLink>
        </div>
      </main>
    </AppFrame>
  );
}

const outlineClass =
  "h-11.5 rounded-md border-ticket-foreground bg-transparent text-base text-ticket-foreground shadow-none hover:bg-ticket-foreground/10 hover:text-ticket-foreground";

/** 올리브 바탕 위 테두리 버튼. 주소가 정해지지 않았으면(null) 비활성으로 둔다. */
function OutlineLink({ href, children }: { href: string | null; children: string }) {
  if (!href) {
    return (
      <Button variant="outline" disabled className={outlineClass}>
        {children}
        <span className="sr-only">(준비 중)</span>
      </Button>
    );
  }
  return (
    <Button variant="outline" asChild className={outlineClass}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    </Button>
  );
}

const NOT_ISSUED_COPY: Record<
  Exclude<BoardingStatus, "issued">,
  { title: string; body: string }
> = {
  recruiting: {
    title: "아직 탑승권이 발급되지 않았어요",
    body: "모집이 끝나고 배차가 확정되면 탑승권이 발급돼요.",
  },
  dispatch_pending: {
    title: "아직 탑승권이 발급되지 않았어요",
    body: "배차가 확정되면 탑승권이 발급돼요. 발급되면 이 화면에서 바로 볼 수 있어요.",
  },
  seating: {
    title: "좌석을 배정하고 있어요",
    body: "좌석 배정이 끝나면 탑승권이 발급돼요. 조금만 기다려 주세요.",
  },
  cancelled: {
    title: "이 여행은 취소됐어요",
    body: "탑승권이 발급되지 않아요. 자세한 안내는 운영팀에 문의해 주세요.",
  },
};

function NotIssued({ pass }: { pass: BoardingPass }) {
  const copy = NOT_ISSUED_COPY[pass.status as Exclude<BoardingStatus, "issued">];
  return (
    <AppFrame>
      <AppBar title="탑승권" backHref={routes.me} />
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-page py-10 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
          <TicketX aria-hidden="true" className="size-7" />
        </span>
        <p className="text-micro text-muted-foreground">{pass.festival.title}</p>
        <h2 className="text-heading text-primary">{copy.title}</h2>
        <p className="text-body break-keep text-muted-foreground">{copy.body}</p>
        <Button asChild size="cta" className="mt-4">
          <Link href={routes.trips}>홈으로 가기</Link>
        </Button>
      </main>
    </AppFrame>
  );
}
