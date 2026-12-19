import Image from "next/image";
import { BrandLogo } from "@/components/noel/brand-logo";
import { Button } from "@/components/ui/button";
import type { Trip } from "../package-model";

const steps = [
  ["가고 싶은 여행을 골라요", "축제 이름이나 지역으로 검색할 수 있어요."],
  ["혼자 한 자리를 신청해요", "썰매를 꾸미고 원하는 탑승지를 골라요."],
  ["인원이 모이면 버스를 요청해요", "배차 후 잔금과 썰매 제출을 확인해요."],
  ["옆자리와 함께 떠나요", "내 탑승권에서 자리와 타는 곳을 확인해요."],
];
const guide = [
  ["모두 혼자 신청해요", "일행끼리 온 사람들 사이에 끼는 일이 없어요."],
  ["얼굴과 연락처는 공개하지 않아요", "사진이나 성별로 사람을 고르는 화면도 없어요."],
  ["대화는 원하는 만큼만", "가볍게 인사만 하고 쉬어도 괜찮아요."],
  ["도착하면 자유롭게", "함께 둘러봐도, 인사하고 각자 걸어가도 좋아요."],
];
const faq = [
  ["소개팅 서비스인가요?", "아니에요. ‘솔로’는 혼자 신청한다는 뜻이고 연애 상태는 묻지 않아요."],
  [
    "옆자리는 어떻게 정하나요?",
    "최종 명단이 확정되면 제출한 썰매 장식을 참고해 자동으로 배정해요.",
  ],
  ["돌아오는 버스도 있나요?", "네. 여행 상세에서 가는 편과 오는 편의 일정을 확인하세요."],
  ["인원이 안 모이면 어떻게 되나요?", "운행 여부를 확인하고 취소 시 전액 환불을 요청해요."],
  [
    "어디에서 출발하나요?",
    "서울 출발이에요. 신청할 때 희망 거점을 고르고 배차 후 확정 위치를 확인하세요.",
  ],
  ["누구나 신청할 수 있나요?", "여행별 연령 조건과 남녀 모집 인원을 먼저 확인해 주세요."],
];
export function Intro({
  trip,
  browse,
  open,
}: {
  trip?: Trip & { count: number };
  browse: () => void;
  open: (id: string) => void;
}) {
  return (
    <main className="mx-auto h-dvh max-w-app overflow-y-auto bg-background">
      <header className="flex h-app-bar items-center justify-between border-b px-page">
        <BrandLogo />
        <button className="min-h-11 text-sm" onClick={browse}>
          둘러보기
        </button>
      </header>
      <section className="px-page py-7">
        <h1 className="text-3xl leading-tight font-bold text-primary">
          혼자 신청하고
          <br />
          옆자리에서 만나요
        </h1>
        <p className="mt-4 text-olive">
          같은 축제에 가는 버스에서 옆자리 한 사람과 먼저 인사를 나눠 보세요.
        </p>
        <Image
          src="/brand/hero-sleigh.png"
          width={900}
          height={600}
          alt="산타와 크리스마스 썰매"
          className="my-5 h-auto w-full"
          priority
        />
        <Button size="cta" onClick={browse}>
          떠나고 싶은 축제 찾기
        </Button>
        <p className="mt-3 text-center text-caption text-olive">
          가상 참가자와 함께하는 체험으로 실제 결제는 없어요.
        </p>
      </section>
      <section className="bg-secondary px-page py-9">
        <h2 className="text-xl font-bold">여행을 고르면 시작돼요</h2>
        <ol>
          {steps.map(([title, text], i) => (
            <li key={title} className="mt-5 flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-olive text-sm text-olive-foreground">
                {i + 1}
              </span>
              <div>
                <strong>{title}</strong>
                <p className="mt-1 text-sm text-olive">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-olive px-page py-9 text-olive-foreground">
        <h2 className="text-xl font-bold">
          무슨 말을 꺼낼지
          <br />
          고민하지 않아도 돼요
        </h2>
        <blockquote className="my-4 rounded-2xl bg-background p-5 text-lg font-bold text-primary">
          “오늘 축제에서 가장 보고 싶은 게 있으세요?”
        </blockquote>
        같은 곳으로 가는 두 사람이니, 축제 이야기로 시작해요.
      </section>
      <section className="px-page py-9">
        <h2 className="text-xl font-bold">부담은 덜고 떠나요</h2>
        {guide.map(([title, text]) => (
          <div key={title} className="border-b py-4">
            <strong>{title}</strong>
            <p className="mt-1 text-sm text-olive">{text}</p>
          </div>
        ))}
      </section>
      {trip && (
        <section className="bg-secondary px-page py-8">
          <h2 className="text-xl font-bold">지금 모집 중인 여행</h2>
          <button
            className="my-4 w-full overflow-hidden rounded-2xl border bg-card text-left"
            onClick={() => open(trip.id)}
          >
            <Image
              src={trip.image}
              alt={trip.imageAlt}
              width={350}
              height={144}
              className="h-36 w-full object-cover"
            />
            <span className="block p-4">
              <strong className="text-lg text-primary">{trip.title}</strong>
              <span className="mt-2 block text-sm">
                {trip.outbound} / 서울 출발 / {trip.price.toLocaleString("ko-KR")}원
              </span>
              <span className="mt-2 block text-caption">
                만 {trip.ageMin}~{trip.ageMax}세 / 모집 중 {trip.count}/{trip.target}명
              </span>
            </span>
          </button>
          <Button variant="outline" size="cta" onClick={browse}>
            모집 중인 여행 모두 보기
          </Button>
        </section>
      )}
      <section className="px-page py-9">
        <h2 className="mb-3 text-xl font-bold">자주 묻는 질문</h2>
        {faq.map(([q, a], i) => (
          <details className="group border-b py-4" key={q} open={!i}>
            <summary className="flex cursor-pointer justify-between font-semibold">
              {q}
              <span aria-hidden className="group-open:hidden">
                +
              </span>
              <span aria-hidden className="hidden group-open:block">
                −
              </span>
            </summary>
            <p className="mt-3 text-sm text-olive">{a}</p>
          </details>
        ))}
      </section>
      <footer className="bg-primary px-page py-10 text-primary-foreground">
        <h2 className="mb-5 text-2xl font-bold">
          이번 크리스마스,
          <br />
          어디로 떠나고 싶으세요?
        </h2>
        <Button size="cta" variant="secondary" onClick={browse}>
          겨울 여행 찾기
        </Button>
      </footer>
    </main>
  );
}
