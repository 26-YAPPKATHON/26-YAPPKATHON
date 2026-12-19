import { MobileCard } from "@/components/mobile/mobile-controls";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { FESTIVALS, PHASES } from "../constants";
export function StatusBadge({ phase }: { phase: number }) {
  return (
    <span className="inline-flex rounded bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
      {PHASES[phase]}
    </span>
  );
}
export function FestivalPoster({
  festival: f,
  className,
  rank,
}: {
  festival: (typeof FESTIVALS)[number];
  className: string;
  rank?: number;
}) {
  return (
    <div className={`relative aspect-3/4 overflow-hidden rounded-lg bg-ticket ${className}`}>
      <Image
        src={f.id === "snow" ? "/photos/snow.webp" : "/photos/xmas.webp"}
        alt={f.id === "snow" ? "눈으로 덮인 산 풍경" : "크리스마스 트리 장식 사진"}
        fill
        sizes="220px"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 flex flex-col justify-between p-3 text-white">
        <div>
          <p className="text-xs font-medium">{rank ? `0${rank} / ` : ""}WINTER 2026</p>
          <p className="mt-3 text-xl leading-tight font-bold">
            {f.id === "lights" ? (
              <>
                별빛이 내리는
                <br />
                크리스마스
              </>
            ) : f.id === "snow" ? (
              <>
                하얀 숲,
                <br />
                겨울의 초대
              </>
            ) : (
              <>
                우리들의
                <br />
                윈터 마켓
              </>
            )}
          </p>
        </div>
        <div>
          <p className="text-xs">{f.date.split(" ")[0]}</p>
          <p className="mt-1 text-xs">{f.location}</p>
          <p className="mt-2 text-xs font-semibold">눈길 SHUTTLE</p>
        </div>
      </div>
    </div>
  );
}
export function BoardingPass({
  festival: f,
  stop,
  onView,
}: {
  festival: (typeof FESTIVALS)[number];
  stop: string;
  onView?: () => void;
}) {
  return (
    <MobileCard>
      <div className="border-b p-4">
        <StatusBadge phase={3} />
        <h2 className="mt-3 text-lg font-bold">{f.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{f.date}</p>
      </div>
      <div className="p-4">
        <p className="text-sm font-semibold">{stop} 출발</p>
        <p className="mt-1 text-xs text-muted-foreground">{f.location} 도착</p>
        <dl className="my-5 grid grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">출발 시간</dt>
            <dd className="mt-1 text-2xl font-bold">{f.time}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">좌석</dt>
            <dd className="mt-1 text-2xl font-bold">08A</dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">귀가 {f.returnTime} / 가상 기사 김눈길</p>
      </div>
      <div className="relative border-t border-dashed p-5">
        <span className="absolute -top-2 -left-2 size-4 rounded-full border bg-background" />
        <span className="absolute -top-2 -right-2 size-4 rounded-full border bg-background" />
        <div
          aria-label="실제 인식 불가능한 데모 QR 패턴"
          className="mx-auto grid size-24 grid-cols-7 gap-0.5 border-4 border-foreground p-1"
        >
          {Array.from({ length: 49 }, (_, i) => (
            <span key={i} className={(i * 7 + (i % 3)) % 4 === 0 ? "bg-card" : "bg-foreground"} />
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          DEMO ONLY / 실제 탑승 불가 / QR 인식 불가
        </p>
      </div>
      {onView && (
        <div className="p-4 pt-0">
          <Button variant="outline" onClick={onView} className="w-full">
            내 탑승권 보기
          </Button>
        </div>
      )}
    </MobileCard>
  );
}
