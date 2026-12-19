"use client";
import { useRef, type PointerEvent } from "react";
import { asset, base } from "@/lib/sleigh-assets";
import type { Config, Sticker } from "@/lib/sleigh-config";
export function Artwork({
  item,
  x = 0,
  y = 0,
  width,
  height,
}: {
  item: typeof base;
  x?: number;
  y?: number;
  width: number;
  height: number;
}) {
  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox={item.viewBox}
      className="pointer-events-none"
    >
      <image href={item.src} width={item.width} height={item.height} />
    </svg>
  );
}
export default function Scene({
  config,
  selected,
  onMove,
  onSelect,
}: {
  config: Config;
  selected?: string;
  onMove?: (s: Sticker) => void;
  onSelect?: (id: string) => void;
}) {
  const drag = useRef<{ id: string; pointer: number; dx: number; dy: number } | null>(null);
  function point(e: PointerEvent<SVGGElement>) {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) * 400) / box.width,
      y: ((e.clientY - box.top) * 270) / box.height,
    };
  }
  return (
    <svg
      viewBox="0 0 400 270"
      className="block w-full select-none"
      role={onMove ? "group" : "img"}
      aria-label={config.map((s) => asset(s.id)!.name).join(", ") + " 장식 썰매"}
    >
      <Artwork item={base} width={400} height={270} />
      {config.map((s) => (
        <g
          key={s.id}
          transform={`translate(${s.x} ${s.y})`}
          className={
            onMove
              ? "cursor-grab touch-none outline-none focus-visible:text-primary active:cursor-grabbing"
              : ""
          }
          role={onMove ? "button" : undefined}
          tabIndex={onMove ? 0 : undefined}
          aria-label={onMove ? asset(s.id)!.name + " 위치 조정" : undefined}
          onFocus={() => onSelect?.(s.id)}
          onKeyDown={(e) => {
            if (!onMove) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect?.(s.id);
              return;
            }
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            onMove({
              ...s,
              x: s.x + (e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0),
              y: s.y + (e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0),
            });
          }}
          onPointerDown={(e) => {
            if (!onMove || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = point(e);
            drag.current = { id: s.id, pointer: e.pointerId, dx: p.x - s.x, dy: p.y - s.y };
            onSelect?.(s.id);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.pointer !== e.pointerId || d.id !== s.id) return;
            const p = point(e);
            onMove?.({ ...s, x: p.x - d.dx, y: p.y - d.dy });
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        >
          {selected === s.id && (
            <circle
              r="29"
              className="stroke-primary"
              strokeDasharray="4 3"
              strokeWidth="2"
              fill="none"
            />
          )}
          <rect x="-30" y="-30" width="60" height="60" fill="transparent" />
          <Artwork item={asset(s.id)!} x={-28} y={-28} width={56} height={56} />
        </g>
      ))}
    </svg>
  );
}
