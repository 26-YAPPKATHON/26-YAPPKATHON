import { SEAT_ASSIGNMENT } from "../constants";
export function SeatMap({ participants }: { participants: number }) {
  const c = SEAT_ASSIGNMENT;
  const seats = Array.from({ length: c.capacity }, (_, i) => String(i + 1).padStart(2, "0") + "A");
  const others = seats
    .filter((s) => s !== c.seat)
    .slice(0, Math.min(c.capacity - 1, participants - 1));
  return (
    <div data-testid="seat-map">
      <p className="text-sm font-semibold">
        {c.coach} / 내 좌석 {c.seat}
      </p>
      <p className="mt-2 text-caption text-content-subtle">자동 배정된 좌석입니다.</p>
      <div className="my-4 flex flex-wrap gap-3 text-xs">
        <span className="font-semibold text-primary">■ 내 자리</span>
        <span className="text-content-subtle">■ 다른 예약석</span>
        <span>□ 빈자리</span>
      </div>
      <div className="">
        <div className="mb-5 flex justify-between border-b pb-3 text-xs text-content-subtle">
          <span className="py-2">운전석</span>
          <span>버스 앞쪽 ↑</span>
        </div>
        <div className="mb-3 grid grid-cols-5 text-center text-xs text-content-subtle">
          <span>창가</span>
          <span>통로</span>
          <span />
          <span>통로</span>
          <span>창가</span>
        </div>
        <div className="space-y-2">
          {Array.from({ length: c.rows }, (_, i) => (
            <div key={i} className="grid grid-cols-5 items-center gap-1">
              {seats.slice(i * 4, i * 4 + 4).map((seat, j) => {
                const mine = seat === c.seat;
                const booked = others.includes(seat);
                return (
                  <div key={seat} className={j === 2 ? "col-span-2 grid grid-cols-2 gap-1" : ""}>
                    {j === 2 && (
                      <span className="flex items-center justify-center text-xs text-content-subtle">
                        {i + 1}
                      </span>
                    )}
                    <div
                      data-seat={seat}
                      data-state={mine ? "mine" : booked ? "reserved" : "empty"}
                      aria-label={`${seat} ${mine ? "내 자리" : booked ? "예약석" : "빈자리"}`}
                      className={`flex h-12 flex-col items-center justify-center rounded-lg text-xs ${mine ? "bg-primary font-bold text-primary-foreground" : booked ? "bg-muted text-content-subtle" : "border border-stroke-subtle bg-surface text-content"}`}
                    >
                      {seat}
                      {mine && <span>내 자리</span>}
                      {booked && <span>예약</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-caption text-content-subtle">
        {c.capacity}석 중 {participants}석 배정 / 빈자리 {c.capacity - participants}석
      </p>
    </div>
  );
}
