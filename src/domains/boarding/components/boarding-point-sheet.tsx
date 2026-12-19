import { BoardingMap } from "@/components/noel/boarding-map";
import { Notice } from "@/components/noel/content";
import type { BoardingPoint } from "@/lib/boarding-points";
import { TicketSheet } from "./ticket-sheet";

/** "타는 곳 지도" 버튼과 탑승 거점 지도 시트. 탑승권이 발급된 뒤에만 쓴다. */
export function BoardingPointSheet({
  point,
  departureTime,
  triggerClassName,
}: {
  point: BoardingPoint;
  departureTime: string | null;
  triggerClassName?: string;
}) {
  return (
    <TicketSheet
      label="타는 곳 지도"
      title="타는 곳"
      description={`${point.name} · ${point.exit}`}
      triggerClassName={triggerClassName}
    >
      <div className="flex flex-col gap-3">
        <BoardingMap points={[point]} selectedId={point.id} label={`타는 곳 지도, ${point.name}`} />
        <Notice>
          {departureTime && `버스는 ${departureTime}에 출발해요. `}출발 10분 전까지 와 주세요.
        </Notice>
      </div>
    </TicketSheet>
  );
}
