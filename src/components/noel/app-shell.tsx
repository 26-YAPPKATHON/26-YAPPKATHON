import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

/** 모바일 웹 화면 틀. PC에서는 가운데 480px 열로 보인다. */
export function AppFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto flex min-h-dvh w-full max-w-app flex-col bg-background text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * 상단 바 (64px). title이 없으면 로고를, 있으면 뒤로 가기와 제목을 보여 준다.
 * action에는 '둘러보기', '나의 여행' 같은 오른쪽 링크나 배지를 넣는다.
 */
export function AppBar({
  title,
  backHref,
  logoHref,
  action,
  className,
}: {
  title?: string;
  backHref?: string;
  /** 로고를 눌렀을 때 갈 주소. 없으면 로고는 링크가 아니다. */
  logoHref?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex h-app-bar shrink-0 items-center justify-between gap-3 border-b bg-background px-page pt-safe-top",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-1">
        {backHref && (
          <Link
            href={backHref}
            aria-label="뒤로 가기"
            className="-ml-2 grid size-control-medium place-items-center rounded-lg hover:bg-accent"
          >
            <ChevronLeft className="size-5" />
          </Link>
        )}
        {title ? (
          <h1 className="truncate text-label font-bold text-foreground">{title}</h1>
        ) : logoHref ? (
          <Link href={logoHref}>
            <BrandLogo />
          </Link>
        ) : (
          <BrandLogo />
        )}
      </div>
      {action && <div className="flex shrink-0 items-center">{action}</div>}
    </header>
  );
}

/** 화면 아래에 붙는 주요 행동 영역. 보통 Button size="cta" 하나를 넣는다. */
export function BottomActionBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-20 mt-auto flex shrink-0 flex-col gap-2 border-t bg-background px-page pt-3 pb-safe-bottom shadow-bar",
        className,
      )}
    >
      <div className="flex flex-col gap-2 pb-3">{children}</div>
    </div>
  );
}

export type BottomNavItem = { href: string; label: string; icon: ReactNode; active?: boolean };

/** 하단 탭 (홈 / 내 여행). 선택된 탭은 위쪽 와인색 선으로 표시한다. */
export function BottomNav({ items, className }: { items: BottomNavItem[]; className?: string }) {
  return (
    <nav
      aria-label="주요 메뉴"
      className={cn(
        "sticky bottom-0 z-20 mt-auto grid shrink-0 auto-cols-fr grid-flow-col border-t bg-background pb-safe-bottom shadow-bar",
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-1 border-t-2 border-transparent py-2 text-micro text-muted-foreground [&_svg]:size-5",
            item.active && "border-primary font-semibold text-primary",
          )}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
