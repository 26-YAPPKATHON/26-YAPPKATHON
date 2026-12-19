import Image from "next/image";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/noel/brand-logo";

/**
 * 처음 들어온 사람에게 보여 주는 소개 화면 (시안 S00). onStart로 여행 목록에 들어간다.
 * 여행 목록과 같은 틀(화면 높이 고정, 56px 상단 바, 안쪽 스크롤)을 쓴다.
 */
export function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex min-h-dvh justify-center bg-muted">
      <div className="relative flex h-dvh w-full max-w-120 min-w-0 flex-col overflow-hidden bg-surface text-content">
        <header className="flex h-14 min-w-0 shrink-0 items-center justify-between border-b px-section pt-safe-top">
          <BrandLogo className="h-9" />
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
          <section className="flex min-w-0 flex-col gap-4 px-section pt-4 pb-6">
            <div className="flex min-w-0 flex-col gap-2.5">
              <h1 className="text-display text-primary">
                크리스마스에 시작되는
                <br />
                이색 버스 소개팅
              </h1>
              <p className="text-body text-muted-foreground">
                혼자 신청하고, 같은 겨울 축제로 떠나는 버스에서 새로운 옆자리를 만나요.
              </p>
              <ul className="grid grid-cols-3 gap-2 pt-1" aria-label="서비스 특징">
                {["혼자 신청", "축제 왕복", "취향 매칭"].map((feature) => (
                  <li
                    key={feature}
                    className="rounded-lg bg-olive-soft px-2 py-2 text-center text-caption font-semibold text-accent-foreground"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <Image
              src="/brand/hero-sleigh.png"
              alt="함께 크리스마스 썰매를 꾸미는 산타와 루돌프"
              width={900}
              height={600}
              priority
              sizes="(max-width: 480px) 100vw, 448px"
              className="mx-auto h-auto w-full max-w-full"
            />
            <Button size="cta" onClick={onStart}>
              버스 소개팅 시작하기
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
