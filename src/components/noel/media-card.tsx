import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** 사진이 위에 붙은 목록 카드 (홈의 여행 카드). href가 있으면 카드 전체가 링크다. */
export function MediaCard({
  href,
  onSelect,
  image,
  imageAlt,
  title,
  meta,
  footer,
  className,
}: {
  href?: string;
  onSelect?: () => void;
  image: string;
  imageAlt: string;
  title: ReactNode;
  meta?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const body = (
    <>
      <div className="relative h-28 w-full bg-muted">
        <Image src={image} alt={imageAlt} fill sizes="480px" className="object-cover" />
      </div>
      <div className="flex flex-col gap-1.5 px-4 pt-3 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-heading text-primary">{title}</h3>
          {(href || onSelect) && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
        </div>
        {meta && <p className="text-caption text-muted-foreground">{meta}</p>}
        {footer && <div className="flex items-center justify-between gap-2">{footer}</div>}
      </div>
    </>
  );
  const classes = cn(
    "flex flex-col overflow-hidden rounded-xl border bg-card shadow-card",
    (href || onSelect) &&
      "transition-colors hover:border-cinnamon focus-visible:outline-2 focus-visible:outline-ring",
    className,
  );
  if (onSelect)
    return (
      <button className={cn(classes, "w-full text-left")} onClick={onSelect}>
        {body}
      </button>
    );
  return href ? (
    <Link href={href} className={classes}>
      {body}
    </Link>
  ) : (
    <article className={classes}>{body}</article>
  );
}
