import { SteeringWheel } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SeatId } from "../constants";

const LEFT = ["A", "B"] as const;
const RIGHT = ["C", "D"] as const;

type SeatKind = "me" | "mate" | "other";

const SEAT_LABEL: Record<SeatKind, string> = { me: "내 자리", mate: "옆자리", other: "다른 좌석" };

const SEAT_STYLE: Record<SeatKind, string> = {
  me: "border-primary bg-primary text-primary-foreground",
  mate: "border-olive bg-olive text-olive-foreground",
  other: "border-input bg-secondary text-muted-foreground",
};

/** 2+2 배열 버스 좌석도. 내 자리는 와인, 옆자리는 올리브로 칠한다. */
export function SeatMap({
  coach,
  seatRows,
  mySeat,
  mateSeat,
  className,
}: {
  coach: string;
  seatRows: number;
  mySeat: SeatId;
  mateSeat: SeatId;
  className?: string;
}) {
  const rows = Array.from({ length: seatRows }, (_, i) => String(i + 1).padStart(2, "0"));
  const kindOf = (seat: string): SeatKind =>
    seat === mySeat ? "me" : seat === mateSeat ? "mate" : "other";

  const renderSeat = (seat: string) => {
    const kind = kindOf(seat);
    return (
      <li
        key={seat}
        className={cn(
          "flex h-8 items-center justify-center rounded-t-sm rounded-b-xs border font-bold",
          SEAT_STYLE[kind],
        )}
      >
        {seat}
        <span className="sr-only"> {SEAT_LABEL[kind]}</span>
      </li>
    );
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="mx-auto w-full max-w-72 rounded-t-2xl rounded-b-xl border border-input bg-cinnamon-soft px-4 pt-2.5 pb-3">
        <div className="mb-2 flex items-center justify-between border-b border-input px-0.5 pt-0.5 pb-2 text-micro text-muted-foreground">
          <SteeringWheel aria-hidden="true" className="size-6 text-input" />
          <span>버스 앞 · 출입문</span>
        </div>
        <ol aria-label={`${coach} 좌석도`} className="flex flex-col gap-1.5 text-micro">
          {rows.map((row, i) => (
            <li key={row} className="flex items-center gap-1.5">
              <ul className="grid flex-1 grid-cols-2 gap-1.5">
                {LEFT.map((col) => renderSeat(`${row}${col}`))}
              </ul>
              <span aria-hidden="true" className="w-6 shrink-0 text-center text-micro text-input">
                {i === 1 ? "통로" : ""}
              </span>
              <ul className="grid flex-1 grid-cols-2 gap-1.5">
                {RIGHT.map((col) => renderSeat(`${row}${col}`))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <ul
        aria-label="좌석 색 안내"
        className="flex items-center justify-center gap-3 text-micro text-muted-foreground"
      >
        {(Object.keys(SEAT_LABEL) as SeatKind[]).map((kind) => (
          <li key={kind} className="flex items-center gap-1">
            <span
              aria-hidden="true"
              className={cn("size-2.5 rounded-xs border", SEAT_STYLE[kind])}
            />
            {SEAT_LABEL[kind]}
          </li>
        ))}
      </ul>
    </div>
  );
}
