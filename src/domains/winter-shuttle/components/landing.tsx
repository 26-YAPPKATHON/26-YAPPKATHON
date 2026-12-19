"use client";

import { useState } from "react";
import Image from "next/image";
import { BusFront, Heart, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppBar, AppFrame, BottomActionBar } from "@/components/noel/app-shell";
import { StepList } from "@/components/noel/content";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";

const features = [
  { label: "혼자 신청", icon: UserRound },
  { label: "축제 왕복", icon: BusFront },
  { label: "취향 매칭", icon: Heart },
];

const snowflakes = Array.from({ length: 18 }, (_, index) => index);

const steps = [
  { title: "가고 싶은 축제를 골라요", description: "함께 즐기고 싶은 크리스마스 축제를 선택해요." },
  {
    title: "나의 취향을 썰매에 담아요",
    description: "좋아하는 오너먼트로 썰매를 꾸미고 혼자 신청해요.",
  },
  {
    title: "나와 닮은 취향의 인연을 만나요",
    description: "취향이 비슷한 사람과 자동으로 옆자리가 매칭돼요.",
  },
  {
    title: "설렘을 안고 함께 떠나요",
    description: "버스 옆자리에서 시작되는 특별한 크리스마스를 즐겨요.",
  },
];

/**
 * 처음 들어온 사람에게 보여 주는 소개 화면 (시안 S00). onStart로 여행 목록에 들어간다.
 * 여행 목록과 같은 틀(화면 높이 고정, 56px 상단 바, 안쪽 스크롤)을 쓴다.
 */
export function Landing({ onStart }: { onStart: () => void }) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [help, setHelp] = useState(false);

  return (
    <div className="flex min-h-dvh justify-center bg-muted">
      <AppFrame className="h-dvh min-h-0 overflow-hidden bg-surface">
        <div ref={setFrame} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            className="pointer-events-none snowfall absolute inset-0 z-10 overflow-hidden"
            aria-hidden
          >
            {snowflakes.map((snowflake) => (
              <span key={snowflake} />
            ))}
          </div>

          <AppBar
            className="relative z-20 bg-surface/95 backdrop-blur-sm"
            action={
              <MobileBottomSheet
                container={frame}
                open={help}
                onOpenChange={setHelp}
                title="새로운 인연을 만나는 방법"
                description="여행을 고르면 시작돼요"
                trigger={
                  <button
                    type="button"
                    className="flex min-h-11 items-center text-body font-medium underline underline-offset-4"
                  >
                    도움말
                  </button>
                }
              >
                <StepList steps={steps} className="gap-5 pt-2" />
              </MobileBottomSheet>
            }
          />

          <main className="relative min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
            <section className="flex min-h-full min-w-0 flex-col gap-4 px-page pt-5 pb-4">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="text-caption font-bold text-olive">올겨울, 가장 설레는 왕복 여행</p>
                <h1 className="text-display text-primary">
                  크리스마스에 시작되는
                  <br />
                  이색 버스 소개팅
                </h1>
                <p className="text-body text-muted-foreground">
                  혼자 신청하고, 같은 겨울 축제로 떠나는 버스에서 새로운 옆자리를 만나요.
                </p>
              </div>

              <ul
                className="grid grid-cols-3 gap-2 rounded-xl border bg-card p-2 shadow-card"
                aria-label="서비스 특징"
              >
                {features.map(({ label, icon: Icon }) => (
                  <li
                    key={label}
                    className="flex flex-col items-center gap-1.5 rounded-lg bg-olive-soft px-2 py-2.5 text-center text-caption font-semibold text-accent-foreground"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-card text-olive shadow-xs">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>

              <div className="relative mx-auto flex w-full max-w-96 flex-1 items-center justify-center overflow-hidden rounded-4xl bg-linear-to-b from-wine-soft to-surface px-4 py-2 shadow-card">
                <span className="absolute top-5 left-5 size-2 rounded-full bg-cinnamon" />
                <span className="absolute top-10 right-7 size-3 rounded-full bg-olive-soft" />
                <Image
                  src="/brand/hero-sleigh.png"
                  alt="함께 크리스마스 썰매를 꾸미는 산타와 루돌프"
                  width={900}
                  height={600}
                  priority
                  sizes="(max-width: 480px) 320px, 320px"
                  className="relative h-auto w-full max-w-80 drop-shadow-sm"
                />
              </div>
            </section>
          </main>

          <BottomActionBar className="relative z-20 border-t-0 bg-surface/95 backdrop-blur-sm">
            <Button size="cta" onClick={onStart}>
              설레는 여행 찾기
            </Button>
          </BottomActionBar>
        </div>
      </AppFrame>
    </div>
  );
}
