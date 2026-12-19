import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppBar, AppFrame, BottomActionBar } from "@/components/noel/app-shell";
import { Notice, Section } from "@/components/noel/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ORNAMENTS, type BoardingStatus } from "@/domains/boarding/constants";
import { SeatMap } from "@/domains/boarding/components/seat-map";
import { SleighTile } from "@/domains/boarding/components/sleigh-tile";
import { getBoardingPass } from "@/domains/boarding/queries";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "자동 좌석 배정 결과 · Noël, Solo" };

// 탑승권이 발급되기 전에는 좌석과 옆자리를 보여 주지 않는다.
const PENDING_COPY: Record<
  Exclude<BoardingStatus, "issued">,
  { title: string; description: string }
> = {
  recruiting: {
    title: "아직 좌석이 배정되지 않았어요",
    description: "모집이 끝나고 출발이 확정되면 옆자리와 좌석이 자동으로 정해져요.",
  },
  dispatch_pending: {
    title: "아직 좌석이 배정되지 않았어요",
    description: "모집이 마감됐어요. 차량 배정이 끝나면 옆자리와 좌석을 알려 드릴게요.",
  },
  seating: {
    title: "좌석을 배정하고 있어요",
    description: "곧 옆자리와 좌석이 정해져요. 조금만 기다려 주세요.",
  },
  cancelled: {
    title: "취소된 여행이에요",
    description: "이 여행은 좌석이 배정되지 않아요.",
  },
};

export default async function SeatPage({ params }: PageProps<"/trips/[tripId]/seat">) {
  const { tripId } = await params;
  const pass = await getBoardingPass(tripId);
  if (!pass) notFound();

  const myTripsLink = (
    <Link
      href={routes.me}
      className="rounded-md bg-accent px-3 py-2 text-caption font-medium text-accent-foreground hover:bg-olive-soft"
    >
      나의 여행
    </Link>
  );

  if (pass.status !== "issued") {
    const copy = PENDING_COPY[pass.status];
    return (
      <AppFrame>
        <AppBar action={myTripsLink} />
        <main className="flex flex-1 flex-col gap-4 px-page pt-6 pb-6">
          <p className="text-caption font-semibold text-muted-foreground">{pass.festival.title}</p>
          <Heading title={copy.title} description={copy.description} />
          <Notice>
            {/* Notice 안의 cn이 text-caption을 지워서 글자 크기를 직접 준다 */}
            <p className="text-caption">
              탑승권이 발급되면 이 화면에서 좌석과 옆자리 썰매를 확인할 수 있어요.
            </p>
          </Notice>
        </main>
        <BottomActionBar>
          <Button asChild size="cta">
            <Link href={routes.trips}>홈으로 돌아가기</Link>
          </Button>
        </BottomActionBar>
      </AppFrame>
    );
  }

  const shared = pass.sharedOrnaments.map((id) => ORNAMENTS[id].name);

  return (
    <AppFrame>
      <AppBar action={myTripsLink} />
      <main className="flex flex-1 flex-col gap-4 px-page pt-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="status" className="px-2.5 py-1">
            탑승권 발급 완료
          </Badge>
          <strong className="text-body font-bold text-primary">
            {pass.coach} · {pass.mySeat}
          </strong>
        </div>

        <Heading
          title={
            <>
              {pass.mate.alias} 썰매와
              <br />
              나란히 앉아요!
            </>
          }
          description="자동 좌석 배정이 완료됐어요."
        />

        <div className="rounded-xl border bg-card p-4 shadow-card">
          <Section title="우리의 썰매" aside="옆자리 매칭">
            <div className="grid grid-cols-2 gap-2.5">
              <SleighTile
                sleigh={pass.me}
                caption={
                  <>
                    {pass.me.alias}
                    <span className="rounded-sm bg-wine-soft px-1.5 text-micro text-primary">
                      나
                    </span>
                  </>
                }
              />
              <SleighTile
                sleigh={pass.mate}
                caption={
                  <>
                    {pass.mate.alias}
                    <span className="text-micro font-normal text-muted-foreground">옆자리</span>
                  </>
                }
              />
            </div>
            <p className="text-caption text-muted-foreground">
              {shared.length > 0
                ? `함께 고른 장식 · ${shared.join(" · ")}`
                : "서로 다른 장식을 구경해 보세요."}
            </p>
          </Section>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-card">
          <Section title="버스 좌석 안내" aside={pass.coach}>
            <p className="text-caption text-muted-foreground">
              내 자리 <strong className="text-primary">{pass.mySeat}</strong> · 옆자리{" "}
              <strong className="text-olive">{pass.mateSeat}</strong>
            </p>
            <SeatMap
              coach={pass.coach}
              seatRows={pass.seatRows}
              mySeat={pass.mySeat}
              mateSeat={pass.mateSeat}
            />
          </Section>
        </div>

        <p className="text-caption text-muted-foreground">좌석과 매칭 상대는 시연용 예시예요.</p>
      </main>
      <BottomActionBar>
        <Button asChild size="cta">
          <Link href={routes.ticket(pass.tripId)}>탑승권 확인</Link>
        </Button>
      </BottomActionBar>
    </AppFrame>
  );
}

// PageHeading은 cn이 text-title을 색으로 보고 text-primary를 지워서 제목이 와인색이 되지 않는다.
// 공용 컴포넌트가 고쳐지기 전까지 같은 모양을 cn 없이 그린다.
function Heading({ title, description }: { title: ReactNode; description: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-title text-primary">{title}</h1>
      <p className="text-body text-muted-foreground">{description}</p>
    </div>
  );
}
