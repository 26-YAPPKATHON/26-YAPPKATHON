"use client";

import { useSyncExternalStore, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  BusFront,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  RotateCcw,
  Snowflake,
  Ticket,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO, FESTIVALS, PHASES, STOPS } from "../constants";

type Booking = { festival: string; stop: string; phase: number; created: boolean };
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener("snow-update", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("snow-update", cb);
  };
};
const snapshot = () => {
  try {
    return localStorage.getItem(DEMO.key) || "";
  } catch {
    return "";
  }
};
function read(raw: string): Booking[] {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data)
      ? data.filter(
          (b): b is Booking =>
            FESTIVALS.some((f) => f.id === b.festival) &&
            STOPS.includes(b.stop) &&
            Number.isInteger(b.phase) &&
            b.phase >= 0 &&
            b.phase <= 3 &&
            typeof b.created === "boolean",
        )
      : [];
  } catch {
    return [];
  }
}
export default function WinterShuttle() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const bookings = read(raw);
  const [tab, setTab] = useState("explore");
  const [selected, setSelected] = useState<string | null>(null);
  const [stop, setStop] = useState<string>(STOPS[0]);
  const [filter, setFilter] = useState("전체");
  const [notice, setNotice] = useState("");
  const festival = FESTIVALS.find((f) => f.id === selected);
  const save = (next: Booking[]) => {
    try {
      localStorage.setItem(DEMO.key, JSON.stringify(next));
      window.dispatchEvent(new Event("snow-update"));
    } catch {
      setNotice("저장 공간을 사용할 수 없어요. 브라우저 저장을 허용해 주세요.");
    }
  };
  const join = () => {
    if (!festival) return;
    const latest = read(snapshot());
    if (latest.some((b) => b.festival === festival.id)) {
      setNotice("이미 참여한 축제예요. 내 여정에서 확인해 주세요.");
      return;
    }
    save([
      ...latest,
      { festival: festival.id, stop, phase: stop === STOPS[0] ? 1 : 0, created: stop !== STOPS[0] },
    ]);
    setSelected(null);
    setTab("journey");
  };
  const advance = (id: string) =>
    save(
      read(snapshot()).map((b) =>
        b.festival === id ? { ...b, phase: Math.min(3, b.phase + 1) } : b,
      ),
    );
  const navigate = (next: string) => {
    setTab(next);
    setSelected(null);
    setNotice("");
    window.scrollTo(0, 0);
  };
  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
        <button
          onClick={() => navigate("explore")}
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
          aria-label="눈길 홈"
        >
          <Snowflake className="size-7 text-primary" />
          눈길<span className="ml-1 text-xs font-medium text-muted-foreground">snowbound</span>
        </button>
        <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          LOCAL DEMO
        </span>
      </header>
      <main className="mx-auto max-w-6xl px-6 md:px-10">
        <p className="mb-5 text-xs leading-relaxed text-muted-foreground">
          가상의 축제와 셔틀로 체험하는 프론트 시연입니다. 실제 예약, 결제와 배차는 이루어지지
          않습니다.
        </p>
        {notice && (
          <p role="status" className="mb-4 rounded-xl bg-secondary p-4 text-sm">
            {notice}
          </p>
        )}
        {festival ? (
          <>
            <Button variant="ghost" onClick={() => setSelected(null)} className="mb-4">
              <ArrowLeft />
              축제 목록
            </Button>
            <div className="grid gap-8 md:grid-cols-2">
              <div className="overflow-hidden rounded-3xl">
                <Image
                  src="/illustrations/winter.svg"
                  alt="눈 내리는 숲과 크리스마스 트리를 지나는 노란 셔틀 일러스트"
                  width={1000}
                  height={600}
                  className="h-full w-full object-cover"
                />
              </div>
              <section>
                <p className="mb-3 text-sm font-semibold text-primary">
                  {festival.tag} / WINTER 2026
                </p>
                <h1 className="text-3xl leading-tight font-bold">{festival.title}</h1>
                <p className="mt-4 leading-relaxed text-muted-foreground">{festival.description}</p>
                <dl className="my-6 grid grid-cols-2 gap-4 rounded-2xl bg-secondary p-5 text-sm">
                  <div>
                    <dt className="text-muted-foreground">여행 날짜</dt>
                    <dd className="mt-1 font-semibold">{festival.date}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">예상 왕복 요금</dt>
                    <dd className="mt-1 font-semibold">{festival.fare.toLocaleString()}원 / 1인</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">가는 편 / 돌아오는 편</dt>
                    <dd className="mt-1 font-semibold">
                      {festival.time} / {festival.returnTime}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">도착지</dt>
                    <dd className="mt-1 font-semibold">{festival.location}</dd>
                  </div>
                </dl>
                <label htmlFor="stop" className="text-lg font-bold">
                  어디서 출발할까요?
                </label>
                <select
                  id="stop"
                  value={stop}
                  onChange={(e) => setStop(e.target.value)}
                  className="mt-3 mb-4 w-full rounded-xl border bg-card p-4"
                >
                  {STOPS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <div className="mb-5 rounded-xl border p-4">
                  <p className="font-semibold">
                    {stop === STOPS[0]
                      ? `딱 한 명이면 출발에 가까워져요!`
                      : "이 출발지의 첫 동행이 되어 주세요"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {stop === STOPS[0]
                      ? `${DEMO.seed}/${DEMO.threshold}명 참여 중. 기존 웨이팅 카드에 참여합니다.`
                      : `새 웨이팅 카드를 만들어요. ${DEMO.threshold}명이 모이면 기사 연결 단계로 이동해요.`}
                  </p>
                </div>
                <Button
                  className="h-14 w-full rounded-xl text-base"
                  disabled={bookings.some((b) => b.festival === festival.id)}
                  onClick={join}
                >
                  {bookings.some((b) => b.festival === festival.id)
                    ? "이미 참여한 축제입니다"
                    : stop === STOPS[0]
                      ? "기존 카드에 1명 참여하기"
                      : "새 웨이팅 카드 만들기"}
                  <ArrowUpRight />
                </Button>
                <p className="mt-3 text-xs text-muted-foreground">
                  참여 비용 0원. 표시된 운임과 일정은 모두 시연용 예시입니다.
                </p>
              </section>
            </div>
          </>
        ) : tab === "explore" ? (
          <>
            <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground">
              <Image
                src="/illustrations/winter.svg"
                width={1000}
                height={600}
                priority
                alt="별빛과 눈 덮인 전나무 사이를 달리는 겨울 셔틀"
                className="h-72 w-full object-cover md:h-96"
              />
              <div className="px-7 pt-7 pb-8 md:absolute md:top-0 md:left-0 md:max-w-sm md:p-10">
                <p className="mb-3 text-xs tracking-widest text-secondary">
                  A LITTLE WINTER GETAWAY
                </p>
                <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">
                  겨울의 설렘까지,
                  <br />
                  같이 가는 눈길.
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-secondary">
                  운전 걱정은 내려두고
                  <br />
                  반짝이는 겨울에 올라타세요.
                </p>
                <Button
                  variant="secondary"
                  className="mt-6 rounded-full"
                  onClick={() => {
                    setSelected("lights");
                    setStop(STOPS[0]);
                  }}
                >
                  크리스마스 셔틀 보기
                  <ArrowUpRight />
                </Button>
              </div>
            </section>
            <section className="my-8 flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4">
              <div className="rounded-full bg-secondary p-3 text-primary">
                <Users />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">함께 모이면, 여행이 시작돼요</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {DEMO.threshold}명 모집 → 기사 연결 → 탑승 확정
                </p>
              </div>
              <span className="text-xs font-semibold text-primary">시연 기준</span>
            </section>
            <div className="mt-10 mb-5 flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-widest text-primary">
                  CURATED WINTER
                </p>
                <h2 className="text-2xl font-bold tracking-tight">이번 겨울, 어디로 갈까요?</h2>
              </div>
              <span className="hidden text-sm text-muted-foreground sm:block">겨울의 장면 03</span>
            </div>
            <div className="mb-6 flex flex-wrap gap-2">
              {["전체", "크리스마스", "눈꽃 여행", "겨울 마켓"].map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => setFilter(f)}
                >
                  {f === "전체" ? "❄ 전체" : f}
                </Button>
              ))}
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {FESTIVALS.filter((f) => filter === "전체" || f.tag === filter).map((f, i) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setSelected(f.id);
                    setStop(STOPS[0]);
                    window.scrollTo(0, 0);
                  }}
                  className="overflow-hidden rounded-2xl border bg-card text-left transition-transform hover:-translate-y-1"
                >
                  <div className="relative">
                    <Image
                      src="/illustrations/winter.svg"
                      alt={`${f.tag} 겨울 셔틀 일러스트`}
                      width={1000}
                      height={600}
                      className={`h-52 w-full object-cover ${i === 1 ? "grayscale" : ""}`}
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-background px-3 py-1 text-xs font-bold text-primary">
                      {PHASES[bookings.find((b) => b.festival === f.id)?.phase ?? 0]}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="mb-2 text-xs text-muted-foreground">
                      {f.date} / {f.location}
                    </p>
                    <h3 className="text-xl font-bold">{f.title}</h3>
                    <div className="mt-5 flex items-center justify-between">
                      <p>
                        <strong>{f.fare.toLocaleString()}원</strong>
                        <span className="ml-1 text-xs text-muted-foreground">왕복 예상</span>
                      </p>
                      <ChevronRight className="size-5" />
                    </div>
                    <div className="mt-4 border-t pt-3 text-xs font-semibold text-primary">
                      {bookings.some((b) => b.festival === f.id)
                        ? `내 참여 카드 / ${bookings.find((b) => b.festival === f.id)?.phase === 0 ? 1 : DEMO.threshold}명 참여`
                        : `${DEMO.seed}명 참여 중 / 한 명만 더 모이면 기준 충족`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mt-7 mb-2 text-xs font-semibold tracking-widest text-primary">
              MY WINTER JOURNEY
            </p>
            <h1 className="mb-3 text-3xl font-bold">
              {tab === "tickets" ? "내 탑승권" : "함께 만드는 여정"}
            </h1>
            <p className="mb-7 text-sm text-muted-foreground">
              {tab === "tickets"
                ? "확정된 겨울 여행을 한눈에. 모든 탑승권은 시연용입니다."
                : "모집부터 탑승까지, 지금 어디쯤 왔는지 확인하세요."}
            </p>
            {(tab === "tickets" ? bookings.filter((b) => b.phase === 3) : bookings).length ===
              0 && (
              <div className="rounded-3xl border bg-card p-10 text-center">
                <Ticket className="mx-auto mb-4 size-10 text-primary" />
                <h2 className="text-xl font-bold">
                  {tab === "tickets" ? "아직 확정된 탑승권이 없어요" : "첫 겨울 여행을 골라보세요"}
                </h2>
                <p className="my-4 text-sm text-muted-foreground">
                  {tab === "tickets"
                    ? "내 여정에서 기사 연결과 탑승 확정을 완료해 주세요."
                    : "축제와 출발지를 고르면 나의 웨이팅 카드가 생겨요."}
                </p>
                <Button onClick={() => navigate(tab === "tickets" ? "journey" : "explore")}>
                  {tab === "tickets" ? "내 여정 보기" : "축제 둘러보기"}
                </Button>
              </div>
            )}
            <div className="grid items-start gap-6 md:grid-cols-2">
              {bookings
                .filter((b) => tab !== "tickets" || b.phase === 3)
                .map((b) => {
                  const f = FESTIVALS.find((f) => f.id === b.festival)!;
                  return (
                    <article
                      key={b.festival}
                      className="overflow-hidden rounded-3xl border bg-card"
                    >
                      <div className="bg-primary p-6 text-primary-foreground">
                        <div className="mb-5 flex justify-between text-xs tracking-widest">
                          <span>
                            SNOWBOUND / {b.phase === 3 ? "BOARDING PASS" : "WAITING CARD"}
                          </span>
                          <Snowflake className="size-5" />
                        </div>
                        <h2 className="text-2xl font-bold">{f.title}</h2>
                        <p className="mt-2 text-sm text-secondary">
                          {f.date} / {f.location}
                        </p>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-primary">
                            {PHASES[b.phase]}
                          </span>
                          <span className="text-sm font-bold">
                            {b.phase === 0 ? 1 : DEMO.threshold}/{DEMO.threshold}명 참여
                          </span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label="참여 인원"
                          aria-valuemin={0}
                          aria-valuemax={DEMO.threshold}
                          aria-valuenow={b.phase === 0 ? 1 : DEMO.threshold}
                          className="my-4 h-2 overflow-hidden rounded-full bg-secondary"
                        >
                          <div
                            className={`h-full rounded-full bg-primary ${b.phase === 0 ? "w-1/8" : "w-full"}`}
                          />
                        </div>
                        <ol className="mb-6 grid grid-cols-4 gap-1">
                          {PHASES.map((p, i) => (
                            <li
                              key={p}
                              className={`text-xs ${i <= b.phase ? "font-bold text-primary" : "text-muted-foreground"}`}
                            >
                              <span className="mb-2 flex size-6 items-center justify-center rounded-full bg-secondary">
                                {i < b.phase ? <Check className="size-3" /> : i + 1}
                              </span>
                              {p}
                            </li>
                          ))}
                        </ol>
                        <p className="mb-2 flex items-center gap-2 text-sm">
                          <MapPin className="size-4 text-primary" />
                          {b.stop}
                        </p>
                        <p className="mb-5 text-sm text-muted-foreground">
                          출발 {f.time} / 귀가 {f.returnTime} / 왕복 {f.fare.toLocaleString()}원
                          예상
                        </p>
                        {b.phase < 3 ? (
                          <>
                            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                              {b.phase === 0
                                ? `새 카드가 만들어졌어요. 지금은 1명, ${DEMO.threshold - 1}명의 동행을 기다려요.`
                                : b.phase === 1
                                  ? "모집 기준을 충족했어요! 다음 버튼으로 가상 기사 연결을 체험해 보세요."
                                  : "가상 기사 김눈길 님과 연결됐어요. 25인승 셔틀, 좌석 08A로 확정할 수 있어요."}
                            </p>
                            <Button
                              className="h-12 w-full rounded-xl"
                              onClick={() => advance(b.festival)}
                            >
                              {b.phase === 0
                                ? "동행 7명 추가하기 (시연)"
                                : b.phase === 1
                                  ? "가상 기사 연결하기"
                                  : "탑승 확정하기 (시연)"}
                            </Button>
                          </>
                        ) : (
                          <div className="relative mt-7 border-t-2 border-dashed pt-6">
                            <div className="mb-5 flex justify-between">
                              <div>
                                <p className="text-xs text-muted-foreground">좌석 / 출발 시간</p>
                                <p className="mt-1 text-3xl font-bold">
                                  08A <span className="text-lg font-medium">/ {f.time}</span>
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                  가상 기사 김눈길 / 25인승 셔틀
                                </p>
                              </div>
                              <div
                                className="grid size-20 grid-cols-7 gap-0.5 border-4 border-primary bg-card p-1"
                                aria-label="실제 인식 불가능한 데모 QR 패턴"
                              >
                                {Array.from({ length: 49 }, (_, i) => (
                                  <span
                                    key={i}
                                    className={
                                      (i * 7 + (i % 3)) % 4 === 0 ? "bg-card" : "bg-primary"
                                    }
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="rounded-lg bg-secondary p-3 text-center text-xs font-semibold text-primary">
                              DEMO ONLY / 실제 탑승 불가 / QR 인식 불가
                            </p>
                            {tab !== "tickets" && (
                              <Button
                                variant="outline"
                                className="mt-4 w-full"
                                onClick={() => navigate("tickets")}
                              >
                                내 탑승권 보기
                                <Ticket />
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          </>
        )}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t py-7 text-xs text-muted-foreground">
          <span>눈길 © 2026 / 상상으로 떠나는 겨울</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (window.confirm("저장한 모든 시연 여정을 지우고 처음부터 시작할까요?")) {
                save([]);
                navigate("explore");
              }
            }}
          >
            <RotateCcw />
            시연 재시작
          </Button>
        </footer>
      </main>
      <nav
        aria-label="주 메뉴"
        className="fixed right-0 bottom-0 left-0 z-20 border-t bg-background/95 pb-5 backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3">
          {[
            { id: "explore", label: "축제 탐색", Icon: Compass },
            { id: "journey", label: "내 여정", Icon: BusFront },
            { id: "tickets", label: "탑승권", Icon: Ticket },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => navigate(id)}
              className={`flex flex-col items-center gap-1 py-3 text-xs ${tab === id ? "font-bold text-primary" : "text-muted-foreground"}`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
