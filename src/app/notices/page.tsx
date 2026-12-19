import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppBar, AppFrame } from "@/components/noel/app-shell";
import { PageHeading } from "@/components/noel/content";
import { EXCEPTION_REASONS, EXCEPTION_REASON_KEYS } from "@/domains/exceptions/constants";
import { routes } from "@/lib/routes";

export const metadata = { title: "예외 상황 화면 | Noël, Solo" };

/** 시연·QA용 목록. */
export default function Page() {
  return (
    <AppFrame>
      <AppBar />
      <main className="flex flex-col gap-5 px-page pt-6 pb-8">
        <PageHeading
          title="예외 상황"
          description="신청과 출발 사이에 생길 수 있는 6가지 화면이에요."
        />
        <ul className="flex flex-col divide-y rounded-xl border bg-card">
          {EXCEPTION_REASON_KEYS.map((key) => {
            const { slug, title } = EXCEPTION_REASONS[key];
            return (
              <li key={key}>
                <Link
                  href={routes.notice(slug)}
                  className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-body font-semibold hover:bg-accent"
                >
                  <span>{title}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </AppFrame>
  );
}
