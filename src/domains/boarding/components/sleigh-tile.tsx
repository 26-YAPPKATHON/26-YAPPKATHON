import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ORNAMENTS, SLEIGH_BASE_SRC, type Sleigh } from "../constants";

/** 꾸민 썰매 한 대. 짙은 초록 바탕과 눈 바닥 위에 썰매와 장식을 겹쳐 그린다. */
export function SleighTile({
  sleigh,
  caption,
  className,
}: {
  sleigh: Sleigh;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="relative isolate h-28 overflow-hidden rounded-md bg-pine">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-radial from-pine-foreground/15 to-transparent"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-1/3 w-full fill-background/95"
        >
          <ellipse cx="50" cy="34" rx="62" ry="24" />
        </svg>
        <span aria-hidden="true" className="absolute top-1 left-2.5 text-micro text-cinnamon">
          ✦
        </span>
        <Image
          src={SLEIGH_BASE_SRC}
          alt={`${sleigh.alias}의 썰매`}
          fill
          sizes="(max-width: 480px) 50vw, 240px"
          className="z-10 object-contain"
        />
        {sleigh.ornaments.map((ornament, i) => (
          <span
            key={`${ornament.id}-${i}`}
            className="absolute z-20 aspect-square -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${clamp(ornament.x)}%`,
              top: `${clamp(ornament.y)}%`,
              width: `${clamp(ornament.size)}%`,
            }}
          >
            <Image
              src={ORNAMENTS[ornament.id].src}
              alt=""
              fill
              sizes="64px"
              className="object-contain"
            />
          </span>
        ))}
      </div>
      {caption && (
        <figcaption className="flex items-center justify-center gap-1 text-caption font-bold">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function clamp(value: number) {
  return Math.min(100, Math.max(0, value));
}
