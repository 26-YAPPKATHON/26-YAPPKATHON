import Image from "next/image";
import { MapPin, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FESTIVALS, PHASES } from "../constants";

export function WinterArtwork({
  mountain = false,
  className,
}: {
  mountain?: boolean;
  className: string;
}) {
  return (
    <Image
      src={mountain ? "/illustrations/winter-road.webp" : "/illustrations/winter-village.webp"}
      alt={
        mountain
          ? "설산 도로를 달리는 붉은 겨울 셔틀"
          : "눈 덮인 마을의 대형 크리스마스 트리와 붉은 셔틀"
      }
      width={1536}
      height={1024}
      sizes="(max-width: 768px) 100vw, 50vw"
      className={className}
    />
  );
}
export function StatusBadge({ phase }: { phase: number }) {
  return (
    <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-sm font-bold text-primary">
      {PHASES[phase]}
    </span>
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
    <article className="rounded-3xl bg-ticket p-5 shadow-xl md:p-8">
      <div className="mb-5 flex items-center justify-between text-primary-foreground">
        <span className="text-sm font-semibold tracking-widest">SNOWBOUND</span>
        <Snowflake className="size-5" />
      </div>
      <div className="overflow-hidden rounded-3xl bg-card">
        <WinterArtwork mountain className="h-48 w-full object-cover" />
        <div className="p-5 text-center">
          <StatusBadge phase={3} />
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
            {stop.split("역")[0]} → {f.id === "snow" ? "대관령" : "겨울 축제"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{f.title}</p>
          <p className="mt-3 font-semibold">{f.date}</p>
          <div className="my-5 grid grid-cols-2 divide-x border-y py-4">
            <div>
              <p className="text-sm text-muted-foreground">출발 시간</p>
              <p className="mt-1 text-4xl font-extrabold">{f.time}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">좌석</p>
              <p className="mt-1 text-4xl font-extrabold">08A</p>
            </div>
          </div>
          <p className="flex items-center justify-center gap-2 font-bold">
            <MapPin className="size-5 text-destructive" />
            {stop}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            귀가 {f.returnTime} / 가상 기사 김눈길
          </p>
        </div>
        <div className="relative border-t-2 border-dashed px-5 pt-6 pb-5">
          <span className="absolute -top-3 -left-3 size-6 rounded-full bg-ticket" />
          <span className="absolute -top-3 -right-3 size-6 rounded-full bg-ticket" />
          <div
            className="mx-auto grid size-28 grid-cols-7 gap-1 border-4 border-ticket p-1"
            aria-label="실제 인식 불가능한 데모 QR 패턴"
          >
            {Array.from({ length: 49 }, (_, i) => (
              <span key={i} className={(i * 7 + (i % 3)) % 4 === 0 ? "bg-card" : "bg-ticket"} />
            ))}
          </div>
          <p className="mt-3 text-center text-xs font-bold text-muted-foreground">
            DEMO ONLY / 실제 탑승 불가 / QR 인식 불가
          </p>
        </div>
      </div>
      {onView && (
        <Button variant="secondary" onClick={onView} className="mt-5 h-12 w-full rounded-xl">
          내 탑승권 보기
        </Button>
      )}
    </article>
  );
}
