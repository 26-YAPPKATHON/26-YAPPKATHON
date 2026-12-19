"use client";
import Image from "next/image";
import { useState } from "react";

function Sleigh({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/sleigh/red-sleigh.png"
      alt=""
      width={96}
      height={64}
      className={"h-16 w-24 object-contain " + className}
    />
  );
}

function Reindeer({ className = "" }: { className?: string }) {
  return (
    <span className={"inline-block " + className}>
      <Image
        src="/sleigh/rudolph.png"
        alt=""
        width={200}
        height={285}
        className="h-24 w-17 rudolph-mask object-contain"
      />
    </span>
  );
}

function RideEnd() {
  return (
    <span className="absolute inset-x-0 top-1/3 text-center text-sm font-semibold opacity-0 motion-safe:animate-ride-end">
      메리 크리스마스, 즐거운 여행 되세요!
    </span>
  );
}

// 눈길 행렬: 루돌프가 두 썰매를 끌고 왼쪽으로 떠나거나, 썰매만 남기고 혼자 달려간다.
function ParadeStage({ ride }: { ride: boolean }) {
  if (ride) {
    return (
      <>
        <RideEnd />
        <div className="absolute right-2 bottom-0 flex items-end motion-safe:animate-rudolph-ride">
          <Reindeer />
          <Sleigh />
          <Sleigh />
        </div>
      </>
    );
  }
  return (
    <div className="absolute right-6 bottom-0 flex items-end">
      <Reindeer className="motion-safe:animate-rudolph-dash" />
      <Sleigh className="motion-safe:animate-sleigh-left" />
    </div>
  );
}

const STARS = [
  "top-2 left-6",
  "top-7 left-20",
  "top-1 left-36",
  "top-10 left-1/2",
  "top-4 right-28",
  "top-9 right-12",
  "top-2 right-4",
];

// 밤하늘 비행: 두 썰매 사이에 하트가 뜨고 함께 날아오르거나, 루돌프만 날아가고 썰매가 눈밭에 남는다.
function FlightStage({ ride }: { ride: boolean }) {
  return (
    <>
      {STARS.map((position, i) => (
        <span
          key={position}
          className={
            "absolute size-1 rounded-full bg-primary-foreground " +
            position +
            (i % 2 ? " motion-safe:animate-twinkle-slow" : " motion-safe:animate-twinkle")
          }
        />
      ))}
      <span className="absolute -inset-x-6 bottom-0 h-7 snow-hill bg-surface" />
      {ride && <RideEnd />}
      {ride ? (
        <div className="absolute right-3 bottom-3 flex items-end motion-safe:animate-fly-away">
          <Reindeer />
          <Sleigh />
          <span className="mb-12 text-2xl text-primary-foreground motion-safe:animate-heart-pop">
            ♥
          </span>
          <Sleigh />
        </div>
      ) : (
        <div className="absolute right-8 bottom-3 flex items-end">
          <Reindeer className="motion-safe:animate-fly-alone" />
          <span className="relative">
            <Sleigh className="motion-safe:animate-sleigh-hop" />
            <span className="absolute -top-3 right-2 rounded-full bg-surface px-2 text-caption text-content motion-safe:animate-bubble-in">
              …
            </span>
          </span>
        </div>
      )}
    </>
  );
}

export function RudolphRide({
  matched,
  variant = "parade",
}: {
  matched: boolean;
  variant?: "parade" | "flight";
}) {
  const [ride, setRide] = useState(matched);
  const [round, setRound] = useState(0);
  const night = variant === "flight";

  function play(next: boolean) {
    setRide(next);
    setRound((r) => r + 1);
  }

  return (
    <section
      className={
        "mt-4 overflow-hidden rounded-lg p-4 " +
        (night ? "bg-primary text-primary-foreground" : "bg-secondary")
      }
    >
      <div
        key={round}
        className={"relative " + (night ? "-mx-4 -mt-4 h-36 overflow-hidden" : "h-24")}
        aria-hidden
      >
        {night ? <FlightStage ride={ride} /> : <ParadeStage ride={ride} />}
      </div>
      <p className="mt-3 text-sm font-semibold" role="status">
        {ride
          ? night
            ? "루돌프가 두 분의 썰매를 싣고 날아올랐어요"
            : "루돌프가 두 분의 썰매를 싣고 출발했어요"
          : "이번엔 루돌프가 혼자 떠났어요"}
      </p>
      <p className={"mt-1 text-caption " + (night ? "opacity-80" : "text-content-subtle")}>
        {ride
          ? "같은 장식을 단 옆자리와 함께 떠나요."
          : "취향 맞는 짝을 찾지 못해 썰매가 남았어요. 보증금은 전액 환불해 드려요."}
      </p>
      <div className="mt-2 flex gap-4 text-caption">
        <button className="underline" onClick={() => play(ride)}>
          다시 보기
        </button>
        {matched && (
          <button className="underline" onClick={() => play(!ride)}>
            {ride ? "매칭이 안 되면?" : "함께 출발하는 모습 보기"}
          </button>
        )}
      </div>
    </section>
  );
}
