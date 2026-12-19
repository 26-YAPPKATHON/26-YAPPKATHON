import type { Metadata } from "next";
import Image from "next/image";
import { Home, Search, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { AppBar, AppFrame, BottomActionBar, BottomNav } from "@/components/noel/app-shell";
import { BoardingMap } from "@/components/noel/boarding-map";
import { BrandLogo } from "@/components/noel/brand-logo";
import {
  CountProgress,
  InfoList,
  InfoRow,
  Notice,
  OptionCard,
  PageHeading,
  Section,
  StepList,
} from "@/components/noel/content";
import { MediaCard } from "@/components/noel/media-card";
import { BOARDING_POINTS } from "@/lib/boarding-points";

export const metadata: Metadata = { title: "디자인 시스템 | Noël, Solo" };

const SWATCHES = [
  { name: "primary · 와인", className: "bg-primary text-primary-foreground" },
  { name: "olive · 올리브", className: "bg-olive text-olive-foreground" },
  { name: "background · 종이", className: "border bg-background text-foreground" },
  { name: "card", className: "border bg-card text-card-foreground" },
  { name: "secondary · 크림", className: "bg-secondary text-secondary-foreground" },
  { name: "accent · 올리브 틴트", className: "bg-accent text-accent-foreground" },
  { name: "cinnamon", className: "bg-cinnamon text-foreground" },
  { name: "cinnamon-soft", className: "bg-cinnamon-soft text-foreground" },
  { name: "wine-soft", className: "bg-wine-soft text-primary" },
  { name: "pine", className: "bg-pine text-pine-foreground" },
  { name: "ticket", className: "bg-ticket text-ticket-foreground" },
  { name: "destructive", className: "bg-destructive text-white" },
] as const;

// 팀이 토큰과 컴포넌트를 한눈에 확인하는 화면. 기능 화면에서 링크하지 않는다.
export default function DesignSystemPage() {
  return (
    <AppFrame>
      <AppBar action={<Badge variant="status">디자인 시스템</Badge>} />

      <main className="flex flex-col gap-10 px-page py-6">
        <PageHeading
          size="display"
          title={
            <>
              혼자 신청하고
              <br />
              옆자리에서 만나요
            </>
          }
          description="같은 축제에 가는 버스에서 옆자리 한 사람과 먼저 인사를 나눠 보세요."
        />

        <Section title="색" description="globals.css의 :root 값. 컴포넌트에서는 이 이름만 쓴다.">
          <ul className="grid grid-cols-2 gap-2">
            {SWATCHES.map((s) => (
              <li
                key={s.name}
                className={`flex h-16 items-end rounded-lg p-2.5 text-micro font-semibold ${s.className}`}
              >
                {s.name}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="글자" description="본문 IBM Plex Sans KR, 장식 Diphylleia">
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
            <p className="text-display text-primary">display 34</p>
            <p className="text-title text-primary">title 24 · 화면 제목</p>
            <p className="text-heading">heading 19 · 카드 제목</p>
            <p className="text-label font-bold">label 16 · 섹션 제목</p>
            <p className="text-body">body 14 · 본문은 해요체로 짧게 써요.</p>
            <p className="text-caption text-muted-foreground">caption 13 · 보조 설명</p>
            <p className="text-micro text-muted-foreground">micro 12 · 메타 정보</p>
            <p className="font-display text-title">임실 산타축제</p>
            <p className="font-display text-label">혼자 왔지만, 나란히 떠나요</p>
          </div>
        </Section>

        <Section title="버튼">
          <div className="flex flex-col gap-2">
            <Button size="cta">혼자 참여하기</Button>
            <Button size="cta" variant="outline">
              내 신청 보기
            </Button>
            <Button size="cta" variant="pine">
              다른 썰매 보기
            </Button>
            <Button size="cta" disabled>
              출발 확정 후 좌석 확인 가능
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="chip" size="chip" aria-pressed="true">
              전체
            </Button>
            <Button variant="chip" size="chip" aria-pressed="false">
              서울 출발
            </Button>
            <Button variant="chip" size="chip" aria-pressed="false">
              경기 출발
            </Button>
            <Button variant="chip" size="chip" aria-pressed="false">
              인천 출발
            </Button>
          </div>
        </Section>

        <Section title="배지">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="status">모집 중 14/16명</Badge>
            <Badge variant="pending">보증금 미정</Badge>
            <Badge variant="olive">탑승 후보</Badge>
            <Badge variant="secondary">예외 상황</Badge>
            <Badge variant="outline">나의 여행</Badge>
          </div>
        </Section>

        <Section title="입력">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="여행 검색"
              placeholder="축제 이름이나 지역으로 검색"
              className="h-11 pl-9"
            />
          </div>
          <RadioGroup defaultValue="sadang" aria-label="탑승 거점" className="gap-2">
            <OptionCard
              value="sadang"
              label="사당 거점"
              description="확정 위치와 시각은 배차 후 알려드려요."
            />
            <OptionCard value="jamsil" label="잠실 거점" />
            <OptionCard value="suwon" label="수원 거점" disabled />
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Checkbox id="agree" defaultChecked />
            <Label htmlFor="agree" className="text-caption font-normal">
              위 내용을 확인했어요
            </Label>
          </div>
        </Section>

        <Section title="카드">
          <MediaCard
            href="/design-system"
            image="/trips/imsil.jpg"
            imageAlt="눈 내린 임실 산타마을 광장과 크리스마스트리"
            title="임실 산타축제"
            meta="12.25 (금) 서울 출발 · 40,000원"
            footer={
              <>
                <span className="text-micro">만 20~39세</span>
                <Badge variant="status">모집 중 14/16명</Badge>
              </>
            }
          />
          <MediaCard
            image="/trips/pyeongchang.jpg"
            imageAlt="눈 덮인 평창 산자락과 통나무집"
            title="평창 겨울여행"
            meta="12.25 (금) 서울 출발 · 40,000원"
            footer={
              <>
                <span className="text-micro">만 20~39세</span>
                <Badge variant="status">모집 중 8/16명</Badge>
              </>
            }
          />
          <CountProgress
            label="모집 중"
            current={14}
            total={16}
            description="최소 인원이 모이면 바로 마감하고 버스를 요청해요."
          />
        </Section>

        <Section title="정보 목록">
          <InfoList>
            <InfoRow label="버스 출발 시각">배차 후 확정</InfoRow>
            <InfoRow label="예상 비용 · 보증금">
              40,000원 · <Badge variant="pending">보증금 미정</Badge>
            </InfoRow>
            <InfoRow label="참여 조건">성별 무관 · 만 20~39세</InfoRow>
          </InfoList>
        </Section>

        <Section
          title="탑승 거점 지도"
          description="거점 전체, 그리고 하나를 강조한 상태. 지도 키가 없으면 목록으로 보여 준다."
        >
          <BoardingMap points={BOARDING_POINTS} label="탑승 거점 지도: 전체" />
          <BoardingMap
            points={BOARDING_POINTS}
            selectedId="sadang"
            label="탑승 거점 지도: 사당 거점 강조"
          />
        </Section>

        <Section title="안내">
          <Notice>
            <strong>돌아오는 버스는 없어요.</strong> 축제장 도착까지만 운행해요.
          </Notice>
          <Notice title="결제 전에 확인해 주세요">
            <ul>
              <li>결제를 마친 순서대로 자리가 확정돼요.</li>
              <li>옆자리는 고를 수 없고, 출발 확정 뒤 정해져요.</li>
            </ul>
          </Notice>
          <Notice tone="dashed" title="옆자리 첫 질문">
            두 분 다 별을 달았네요. 오늘 야경을 어디서 찍고 싶으세요?
          </Notice>
        </Section>

        <Section title="단계">
          <div className="rounded-xl bg-secondary p-5">
            <StepList
              steps={[
                {
                  title: "가고 싶은 여행을 골라요",
                  description: "축제 이름이나 지역으로 검색할 수 있어요.",
                },
                {
                  title: "혼자 한 자리를 신청해요",
                  description: "일행 없이 내 자리 하나만 신청하면 돼요.",
                },
                { title: "인원이 모이면 버스를 요청해요" },
              ]}
            />
          </div>
        </Section>

        <Section
          title="하단 영역"
          description="실제 화면에서는 화면 아래에 붙는다. 둘 중 하나만 쓴다."
        >
          <div className="overflow-hidden rounded-xl border">
            <BottomActionBar className="static">
              <Button size="cta">떠나고 싶은 축제 찾기</Button>
            </BottomActionBar>
          </div>
        </Section>

        <Section title="브랜드 에셋">
          <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <BrandLogo />
            <BrandLogo size="sm" />
          </div>
          <Image
            src="/brand/hero-sleigh.png"
            alt="함께 크리스마스 썰매를 꾸미는 산타와 루돌프"
            width={900}
            height={600}
            className="h-auto w-full"
          />
        </Section>
      </main>

      <BottomNav
        items={[
          { href: "/design-system", label: "홈", icon: <Home />, active: true },
          { href: "/design-system#my", label: "내 여행", icon: <Ticket /> },
        ]}
      />
    </AppFrame>
  );
}
