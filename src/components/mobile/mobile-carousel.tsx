"use client";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function MobileCarousel({
  label,
  items,
  peek = false,
}: {
  label: string;
  items: { id: string; label: string; content: ReactNode; onSelect: () => void }[];
  peek?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, scroll: 0, moved: false, active: false });
  const [position, setPosition] = useState({ index: 0, start: true, end: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setPosition((previous) => ({
        ...previous,
        start: el.scrollLeft < 2,
        end:
          el.scrollWidth <= el.clientWidth + 2 ||
          el.scrollLeft >= el.scrollWidth - el.clientWidth - 2,
      })),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);
  const go = (delta: number, absolute = false) => {
    const el = track.current;
    if (!el) return;
    const index = Math.max(
      0,
      Math.min(items.length - 1, absolute ? delta : position.index + delta),
    );
    const child = el.children[index] as HTMLElement;
    el.scrollTo({
      left: child.offsetLeft - (el.children[0] as HTMLElement).offsetLeft,
      behavior: "auto",
    });
  };
  return (
    <section
      role="region"
      aria-roledescription="캐러셀"
      aria-label={label}
      className="group relative"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          go(event.key === "ArrowRight" ? 1 : -1);
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          go(event.key === "Home" ? 0 : items.length - 1, true);
        }
      }}
    >
      <div
        ref={track}
        tabIndex={0}
        aria-label={`${label} 슬라이드 이동`}
        className={`relative carousel-track flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none select-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset ${peek ? "scroll-px-section gap-3 px-section pb-2" : ""}`}
        onScroll={(event) => {
          const el = event.currentTarget;
          const step =
            (el.children[1] as HTMLElement)?.offsetLeft -
              (el.children[0] as HTMLElement)?.offsetLeft || el.clientWidth;
          setPosition({
            index: Math.min(items.length - 1, Math.round(el.scrollLeft / step)),
            start: el.scrollLeft < 2,
            end: el.scrollLeft >= el.scrollWidth - el.clientWidth - 2,
          });
        }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = {
            x: event.clientX,
            scroll: event.currentTarget.scrollLeft,
            moved: false,
            active: true,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current.active) return;
          const dx = event.clientX - drag.current.x;
          if (Math.abs(dx) > 6) {
            drag.current.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.style.scrollSnapType = "none";
            event.currentTarget.scrollLeft = drag.current.scroll - dx;
          }
        }}
        onPointerUp={(event) => {
          drag.current.active = false;
          event.currentTarget.style.scrollSnapType = "";
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => {
          drag.current.active = false;
          if (track.current) track.current.style.scrollSnapType = "";
        }}
        onClickCapture={(event) => {
          if (drag.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = false;
          }
        }}
      >
        {items.map((item, i) => (
          <button
            key={item.id}
            onClick={item.onSelect}
            draggable={false}
            aria-label={item.label}
            className={`shrink-0 snap-start text-left outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset ${peek ? "basis-5/12" : "w-full"}`}
            tabIndex={!peek && position.index !== i ? -1 : 0}
          >
            {item.content}
          </button>
        ))}
      </div>
      {[-1, 1].map((delta) => (
        <button
          key={delta}
          aria-label={`${label} ${delta === -1 ? "이전" : "다음"}`}
          disabled={delta === -1 ? position.start : position.end}
          onClick={() => go(delta)}
          className={`absolute z-10 hidden size-8 items-center justify-center rounded-full border bg-surface/95 text-content opacity-0 shadow-sm transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 disabled:opacity-30 motion-reduce:transition-none sm:flex ${peek ? "top-1/3 -translate-y-1/2" : "bottom-1"} ${delta === -1 ? "left-1" : "right-1"}`}
        >
          {delta === -1 ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      ))}
      {!peek && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center">
          {items.map((item, i) => (
            <button
              key={item.id}
              onClick={() => go(i, true)}
              aria-label={`${i + 1}번째 기획전 보기`}
              aria-current={position.index === i ? "true" : undefined}
              className="flex size-7 items-center justify-center"
            >
              <span
                className={`h-1 rounded-full ${position.index === i ? "w-4 bg-content" : "w-1 bg-content/25"}`}
              />
            </button>
          ))}
        </div>
      )}
      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {position.index + 1} / {items.length}
      </span>
    </section>
  );
}
