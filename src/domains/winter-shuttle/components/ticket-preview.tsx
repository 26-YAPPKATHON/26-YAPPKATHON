"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { SeatMap } from "./seat-map";
/** Presentation-only example. Never reads or writes booking storage. */
export const TICKET_EXAMPLE = {
  title: "담양 산타축제",
  date: "2026.12.25 (금)",
  stop: "잠실역 4번 출구",
  destination: "담양 메타세쿼이아랜드",
  time: "08:00",
  returnDate: "2026.12.25 (금)",
  returnTime: "19:00",
  coach: "1호차",
  seat: "08A",
  count: 12,
  max: 16,
} as const;
export function TicketPreview({
  after,
  container,
  pending,
}: {
  after: boolean;
  container: HTMLElement | null;
  pending?: {
    title: string;
    date: string;
    stop: string;
    count: number;
    max: number;
    state?: string;
    schedule?: string;
  };
}) {
  const [seatOpen, setSeatOpen] = useState(false);
  const e = TICKET_EXAMPLE;
  const waiting = pending || e;
  if (!after)
    return (
      <section className="py-5">
        <h2 className="text-lg font-bold">{waiting.title}</h2>
        <p className="mt-2 text-sm text-content-subtle">
          {waiting.date} / {waiting.stop}
        </p>
        <p className="mt-2 text-sm text-content-subtle">
          {pending?.schedule ||
            `가는 편 ${e.time} / 오는 편 ${e.returnDate} ${e.returnTime} ${e.destination}`}
        </p>
        <p className="mt-6 text-sm font-semibold">
          {waiting.count}/{waiting.max}명 {pending?.state || "모집 중"}
        </p>
        <progress
          value={waiting.count}
          max={waiting.max}
          className="mt-3 h-1.5 w-full progress-count"
        />
        <p className="mt-4 text-sm leading-relaxed text-content-subtle">
          모집 마감과 기사 연결 후 배차가 정해지면 탑승권을 확인할 수 있어요.
        </p>
        {!pending && <p className="mt-3 text-caption text-content-subtle">미리보기 예시</p>}
      </section>
    );
  return (
    <article data-testid="ticket-preview" className="overflow-hidden rounded-3xl bg-secondary">
      <div className="relative min-h-48 px-5 pt-5 pb-24">
        <p className="text-xs font-semibold tracking-widest text-primary">WINTER BOARDING PASS</p>
        <h2 className="mt-3 text-2xl font-bold">{e.title}</h2>
        <p className="mt-2 text-sm">{e.date}</p>
        <Image
          src="/illustrations/winter-clay.webp"
          width={145}
          height={110}
          alt="눈 쌓인 전나무와 겨울 셔틀"
          className="absolute right-5 bottom-1 h-28 w-36 object-contain"
        />
        <span aria-hidden="true" className="absolute bottom-8 left-6 text-3xl text-white">
          ❄
        </span>
      </div>
      <div className="rounded-t-3xl bg-surface p-5">
        <p className="text-xs font-semibold text-primary">탑승 확정</p>
        <p className="mt-3 text-lg font-bold">서울 → 담양</p>
        <p className="mt-2 text-sm">{e.stop}</p>
        <p className="mt-1 text-caption text-content-subtle">{e.destination}</p>
        <div className="my-5 grid grid-cols-2 border-y py-4">
          <div>
            <p className="text-xs text-content-subtle">출발 시간</p>
            <p className="mt-1 text-3xl font-bold">{e.time}</p>
          </div>
          <div>
            <p className="text-xs text-content-subtle">{e.coach} / 내 좌석</p>
            <p className="mt-1 text-3xl font-bold">{e.seat}</p>
          </div>
        </div>
        <p className="mb-4 text-caption text-content-subtle">
          오는 편 {e.returnDate} {e.returnTime} / {e.destination}
        </p>
        <MobileBottomSheet
          container={container}
          open={seatOpen}
          onOpenChange={setSeatOpen}
          title="내 좌석 미리보기"
          description={`${e.coach} / ${e.seat} / ${e.time} / ${e.stop}`}
          trigger={
            <Button variant="outline" className="h-11 w-full">
              내 좌석 보기
            </Button>
          }
        >
          <SeatMap participants={e.count} />
        </MobileBottomSheet>
        <div className="relative mt-5 border-t border-dashed pt-5">
          <span
            aria-hidden="true"
            className="absolute -top-2 -left-7 size-4 rounded-full bg-secondary"
          />
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-7 size-4 rounded-full bg-secondary"
          />
          <div
            aria-label="미리보기 예시 QR, 실제 탑승용이 아님"
            className="mx-auto grid size-24 grid-cols-7 gap-0.5 border-4 border-content p-1"
          >
            {Array.from({ length: 49 }, (_, i) => (
              <span key={i} className={i % 3 === 0 ? "bg-surface" : "bg-content"} />
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-content-subtle">미리보기 예시</p>
        </div>
      </div>
    </article>
  );
}
