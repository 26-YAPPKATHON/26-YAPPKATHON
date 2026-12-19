"use client";
import { useState } from "react";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { SeatMap } from "./seat-map";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { FESTIVALS, PHASES, SEAT_ASSIGNMENT } from "../constants";
export function StatusBadge({ phase }: { phase: number }) {
  if (phase === 0) return null;
  return (
    <span className="inline-flex rounded bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
      {PHASES[phase]}
    </span>
  );
}
export function FestivalPoster({
  festival: f,
  className,
}: {
  festival: (typeof FESTIVALS)[number];
  className: string;
}) {
  return (
    <div className={`relative aspect-3/4 overflow-hidden rounded-lg bg-surface ${className}`}>
      <Image
        src={f.image}
        alt={f.imageAlt}
        draggable={false}
        fill
        sizes="220px"
        className={f.imageKind === "photo" ? "object-cover" : "object-contain"}
      />
    </div>
  );
}
export function FestivalHero({ festival: f }: { festival: (typeof FESTIVALS)[number] }) {
  return (
    <div
      data-testid="festival-hero"
      className="relative aspect-square w-full overflow-hidden bg-surface"
    >
      {f.imageKind === "poster" && (
        <Image
          src={f.image}
          alt=""
          aria-hidden="true"
          draggable={false}
          fill
          sizes="480px"
          className="scale-110 object-cover blur-xl"
        />
      )}
      <Image
        src={f.image}
        alt={f.imageAlt}
        draggable={false}
        fill
        sizes="(max-width: 480px) 100vw, 480px"
        priority
        className={f.imageKind === "photo" ? "object-cover" : "object-contain"}
      />
    </div>
  );
}
export function BoardingPass({
  festival: f,
  stop,
  onView,
  date,
  container,
  participants,
  festive = false,
}: {
  festival: (typeof FESTIVALS)[number];
  stop: string;
  date: string;
  container: HTMLElement | null;
  participants: number;
  festive?: boolean;
  onView?: () => void;
}) {
  const [seatOpen, setSeatOpen] = useState(false);
  return (
    <article className={festive ? "divide-y overflow-hidden rounded-3xl bg-surface" : "divide-y"}>
      {festive && (
        <div className="relative h-40 bg-secondary p-5">
          <p className="text-xs tracking-widest text-primary">WINTER BOARDING PASS</p>
          <Image
            src="/illustrations/winter-clay.webp"
            width={160}
            height={120}
            alt="눈 쌓인 전나무와 겨울 셔틀"
            className="absolute right-5 bottom-2 h-28 w-40 object-contain"
          />
        </div>
      )}
      <div className={festive ? "p-5" : "pb-4"}>
        <p className="mb-3 text-sm font-semibold text-primary">
          배차가 확정됐어요. 좌석이 자동 배정됐어요.
        </p>
        <StatusBadge phase={3} />
        <h2 className="mt-3 text-lg font-bold">{f.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {date}
          {f.returnDate && f.returnDate !== date ? ` → ${f.returnDate}` : ""}
        </p>
      </div>
      <div className={festive ? "p-5" : "py-4"}>
        <p className="text-sm font-semibold">{stop} 출발</p>
        <p className="mt-1 text-xs text-muted-foreground">{f.location} 도착</p>
        <dl className="my-5 grid grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">출발 시간</dt>
            <dd className="mt-1 text-2xl font-bold">{f.time}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">좌석</dt>
            <dd className="mt-1 text-2xl font-bold">{SEAT_ASSIGNMENT.seat}</dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">
          귀가 {f.returnDate || date} {f.returnTime} / 기사 김눈길
        </p>
        <p className="mt-1 text-xs text-muted-foreground">귀가 출발 {f.returnStop || f.location}</p>
      </div>
      <div className={festive ? "p-5" : "pb-4"}>
        <p className="mb-3 text-sm">
          {SEAT_ASSIGNMENT.coach} / {SEAT_ASSIGNMENT.seat}
        </p>
        <MobileBottomSheet
          container={container}
          open={seatOpen}
          onOpenChange={setSeatOpen}
          title="내 좌석"
          description={`${f.title} / ${date} / ${f.time} / ${stop}`}
          trigger={
            <Button variant="outline" className="w-full">
              내 좌석 보기
            </Button>
          }
        >
          <SeatMap participants={participants} />
        </MobileBottomSheet>
      </div>
      <div className={festive ? "border-dashed p-5" : "py-5"}>
        <div
          aria-label="탑승권 QR 패턴"
          className="mx-auto grid size-24 grid-cols-7 gap-0.5 border-4 border-foreground p-1"
        >
          {Array.from({ length: 49 }, (_, i) => (
            <span key={i} className={(i * 7 + (i % 3)) % 4 === 0 ? "bg-card" : "bg-foreground"} />
          ))}
        </div>
      </div>
      {onView && (
        <div className="pt-4">
          <Button variant="outline" onClick={onView} className="w-full">
            내 탑승권 보기
          </Button>
        </div>
      )}
    </article>
  );
}
