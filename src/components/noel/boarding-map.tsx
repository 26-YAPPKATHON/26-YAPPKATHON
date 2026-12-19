import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { naverMapLink, type BoardingPoint } from "@/lib/boarding-points";

export type BoardingMapProps = {
  /** 지도에 찍을 거점들. 하나면 그 거점을 가운데에, 여러 개면 모두 보이게 맞춘다. */
  points: readonly BoardingPoint[];
  /** 강조할 거점 (내 탑승 거점). 없으면 강조하지 않는다. */
  selectedId?: string;
  /** 지도 영역 접근성 이름. 기본 "탑승 거점 지도" */
  label?: string;
  className?: string;
};

/**
 * 탑승 거점 지도. 어느 화면에서든 쓴다 (여행 상세, 탑승권 시트, 신청 …).
 * 계약용 임시 구현: 지금은 거점 목록과 네이버 지도 링크만 보여 준다.
 * 실제 네이버 지도(Maps JS v3)와 키 없을 때의 대체 화면은 map-core 워커가 이 파일에서 구현한다.
 * props는 바꾸지 않는다.
 */
export function BoardingMap({
  points,
  selectedId,
  label = "탑승 거점 지도",
  className,
}: BoardingMapProps) {
  return (
    <div
      aria-label={label}
      className={cn("flex flex-col gap-2 rounded-xl border bg-card p-4", className)}
    >
      {points.map((p) => (
        <a
          key={p.id}
          href={naverMapLink(p)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-2 text-caption",
            p.id === selectedId && "font-bold text-primary",
          )}
        >
          <MapPin className="size-4 shrink-0" />
          {p.name} · {p.exit}
        </a>
      ))}
    </div>
  );
}
