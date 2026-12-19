import type { ReactNode } from "react";
import { BrandLogo } from "@/components/noel/brand-logo";
import { Badge } from "@/components/ui/badge";
import { findBoardingPoint } from "@/lib/boarding-points";
import { cn } from "@/lib/utils";
import type { BoardingPass } from "../constants";
import { OrnamentBall, TicketArt } from "./ticket-art";
import { TicketQr } from "./ticket-qr";

const SCALLOPS = Array.from({ length: 14 }, (_, i) => i);

/** "2026-12-25" → "2026. 12. 25. (금)". 요일은 한국 시간 기준. */
export function formatTicketDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  // 한국 정오로 잡아 어느 시간대의 서버에서도 날짜가 밀리지 않게 한다.
  const noonKst = new Date(Date.UTC(year, month - 1, day, 3));
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    weekday: "short",
  }).format(noonKst);
  return `${year}. ${month}. ${day}. (${weekday})`;
}

function Pending() {
  return <Badge variant="pending">미정</Badge>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center">
      <dt className="w-21 shrink-0 text-caption text-olive">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1 text-label font-semibold">{children}</dd>
    </div>
  );
}

function Scallops({ side }: { side: "top" | "bottom" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-x-0 flex justify-evenly",
        side === "top" ? "-top-2" : "-bottom-2",
      )}
    >
      {SCALLOPS.map((i) => (
        <span key={i} className="size-4 rounded-full bg-ticket" />
      ))}
    </div>
  );
}

/**
 * 절취선 양 끝의 반원 홈. 프레임 선은 홈을 따라 둥글게 비켜 간다:
 * 프레임 안쪽만 보이게 자른 큰 원(테두리)이 프레임 선을 덮고, 종이 끝에는 작은 반원 홈을 판다.
 */
function Notch({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 h-13 w-3 -translate-y-1/2 overflow-hidden",
          left ? "-left-px" : "-right-px",
        )}
      >
        <span
          className={cn(
            "absolute top-0 size-13 rounded-full border border-primary bg-background",
            left ? "-left-10.5" : "-right-10.5",
          )}
        />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 size-6 -translate-y-1/2 rounded-full bg-ticket",
          left ? "-left-4.25 -translate-x-1/2" : "-right-4.25 translate-x-1/2",
        )}
      />
    </>
  );
}

function Seat({ seat, label, mine }: { seat: string; label: string; mine: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <OrnamentBall filled={mine} />
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold">{seat}</span>
        <span className="text-caption text-olive">{label}</span>
      </span>
    </div>
  );
}

/** 종이 탑승권. status가 issued일 때만 그린다. */
export function TicketCard({ pass }: { pass: BoardingPass }) {
  const point = findBoardingPoint(pass.boardingPointId);
  return (
    <section
      aria-label="탑승권"
      className="relative overflow-hidden rounded-sm bg-background px-4 pt-3 pb-2.5 text-primary"
    >
      <Scallops side="top" />
      <Scallops side="bottom" />

      <div className="flex h-5 items-center justify-between text-caption font-semibold">
        <BrandLogo size="sm" className="h-5" />
        <span>본인 1명 탑승</span>
      </div>

      <div className="mt-1.5 border border-primary">
        <div className="flex flex-col items-center px-4 pt-1.5">
          <TicketArt className="max-w-62" />
          <h2 className="font-display text-4xl leading-tight font-normal tracking-normal whitespace-nowrap">
            {pass.festival.title}
          </h2>
        </div>

        <dl className="flex h-27 flex-col justify-between border-t border-primary px-4.5 py-1.5">
          <Row label="날짜">{formatTicketDate(pass.date)}</Row>
          <Row label="출발 시각">
            {pass.departureTime ?? <Pending />}
            <span aria-hidden="true">·</span>
            {pass.vehicleNumber ?? <Pending />}
          </Row>
          <Row label="타는 곳">
            {point ? (
              <>
                {point.name}
                <span className="text-caption font-normal">{point.exit}</span>
              </>
            ) : (
              <Pending />
            )}
          </Row>
          <Row label="가는 곳">{pass.festival.place ?? <Pending />}</Row>
        </dl>

        <div className="flex h-13.5 items-center border-t border-primary px-4.5 pt-0.5">
          <span className="w-21 shrink-0 text-caption text-olive">좌석</span>
          <div className="flex gap-5">
            <Seat seat={pass.mySeat} label="내 자리" mine />
            <Seat seat={pass.mateSeat} label="옆자리" mine={false} />
          </div>
        </div>

        <div className="relative flex h-8 items-center px-7.5">
          <Notch side="left" />
          <Notch side="right" />
          <span aria-hidden="true" className="w-full border-t border-dashed border-primary" />
        </div>

        <div className="flex flex-col items-center gap-2 pb-1">
          <p className="font-display text-lg">혼자 왔지만, 나란히 떠나요</p>
          <TicketQr reference={pass.ticketReference} />
        </div>
      </div>

      <p className="mt-0.5 text-center text-caption">탑승 확인용 QR</p>
    </section>
  );
}
