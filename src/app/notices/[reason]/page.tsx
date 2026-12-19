import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExceptionScreen } from "@/domains/exceptions/components/exception-screen";
import {
  EXCEPTION_REASONS,
  EXCEPTION_REASON_KEYS,
  exceptionKeyFromSlug,
} from "@/domains/exceptions/constants";
import { DEMO_TRIP } from "@/domains/exceptions/fixtures";

// 6개 주소만 있다. 그 밖의 주소는 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return EXCEPTION_REASON_KEYS.map((key) => ({ reason: EXCEPTION_REASONS[key].slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/notices/[reason]">): Promise<Metadata> {
  const key = exceptionKeyFromSlug((await params).reason);
  return { title: key ? `${EXCEPTION_REASONS[key].title} | Noël, Solo` : "Noël, Solo" };
}

export default async function Page({ params }: PageProps<"/notices/[reason]">) {
  const key = exceptionKeyFromSlug((await params).reason);
  if (!key) notFound();
  // 지금은 시연용 여행을 보여 준다. 실제 여행 데이터가 생기면 여기서 넘긴다.
  return <ExceptionScreen reason={key} trip={DEMO_TRIP} />;
}
