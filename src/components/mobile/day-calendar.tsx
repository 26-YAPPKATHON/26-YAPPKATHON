"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function koreanDay(ymd: string) {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-").map(Number);
  return `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")} (${["일", "월", "화", "수", "목", "금", "토"][new Date(y, m - 1, d).getDay()]})`;
}
export function DayCalendar({
  value,
  onChange,
  start,
  end,
}: {
  value: string;
  onChange: (value: string) => void;
  start?: string;
  end?: string;
}) {
  const today = localDay();
  const min = start && start > today ? start : today;
  const [month, setMonth] = useState((value || min).slice(0, 7));
  const [y, m] = month.split("-").map(Number);
  const shift = (n: number) => {
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };
  const first = new Date(y, m - 1, 1).getDay();
  const count = new Date(y, m, 0).getDate();
  return (
    <div aria-label="여행 날짜 달력">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="이전 달"
          disabled={month <= min.slice(0, 7)}
          onClick={() => shift(-1)}
          className="flex size-11 items-center justify-center disabled:text-content-disabled"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p aria-live="polite" className="font-bold">
          {y}년 {m}월
        </p>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!!end && month >= end.slice(0, 7)}
          onClick={() => shift(1)}
          className="flex size-11 items-center justify-center disabled:text-content-disabled"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
          <span key={d} className="mb-2 text-xs text-content-subtle">
            {d}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={"blank" + i} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const day = `${month}-${String(i + 1).padStart(2, "0")}`;
          const disabled = day < min || (!!end && day > end);
          return (
            <button
              type="button"
              key={day}
              disabled={disabled}
              aria-label={koreanDay(day)}
              aria-pressed={value === day}
              onClick={() => onChange(day)}
              className={`flex h-11 items-center justify-center rounded-full text-sm outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:text-content-disabled disabled:opacity-40 ${value === day ? "bg-primary font-bold text-primary-foreground" : ""}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-caption text-content-subtle">
        {value ? koreanDay(value) : "여행할 하루를 선택해 주세요."}
      </p>
    </div>
  );
}
