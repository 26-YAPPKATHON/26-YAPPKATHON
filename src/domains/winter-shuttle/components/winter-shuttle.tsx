"use client";

import { useSyncExternalStore, useState, useRef } from "react";

import { ArrowLeft, BusFront, ChevronRight, Compass, RotateCcw, Ticket } from "lucide-react";
import { FilterChips, MobileBottomSheet, MobileCard } from "@/components/mobile/mobile-controls";
import { Button } from "@/components/ui/button";
import { BoardingPass, FestivalPoster, StatusBadge } from "./winter-ui";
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
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [stopOpen, setStopOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const top = () => scrollRef.current?.scrollTo({ top: 0 });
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
    top();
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
    top();
  };
  const open = (id: string) => {
    setSelected(id);
    setStop(STOPS[0]);
    top();
  };
  const eligible = (f: (typeof FESTIVALS)[number]) =>
    filter === "전체" ||
    (filter === "모집 중"
      ? !bookings.some((b) => b.festival === f.id && b.phase === 3)
      : f.tag === filter);
  return (
    <div className="flex h-dvh items-center justify-center bg-muted sm:py-4">
      <div
        ref={setFrame}
        data-testid="phone-frame"
        className="relative flex h-full w-full max-w-md transform flex-col overflow-hidden bg-background sm:rounded-2xl sm:border sm:shadow-lg"
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
          {selected ? (
            <button
              aria-label="축제 목록"
              onClick={() => setSelected(null)}
              className="flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="size-5" />
              축제 상세
            </button>
          ) : (
            <button
              aria-label="눈길 홈"
              onClick={() => navigate("explore")}
              className="flex items-center gap-1.5 text-xl font-bold"
            >
              <BusFront className="size-6" />
              눈길
            </button>
          )}
          <span className="text-xs text-muted-foreground">겨울 셔틀 / DEMO</span>
        </header>
        <div
          ref={scrollRef}
          data-testid="phone-scroll"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <p className="bg-muted px-4 py-2 text-xs text-muted-foreground">
            로컬 시연입니다. 실제 예약, 결제와 배차는 없습니다.
          </p>
          {notice && (
            <p role="status" className="p-4 text-sm">
              {notice}
            </p>
          )}
          {festival ? (
            <>
              <div className="flex justify-center bg-muted py-6">
                <FestivalPoster festival={festival} className="w-44" />
              </div>
              <section className="p-4">
                <StatusBadge phase={bookings.find((b) => b.festival === festival.id)?.phase ?? 0} />
                <h1 className="mt-3 text-2xl leading-snug font-bold">{festival.title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{festival.location}</p>
                <p className="mt-5 text-2xl font-bold">
                  {festival.fare.toLocaleString()}원{" "}
                  <span className="text-sm font-normal text-muted-foreground">왕복 예상 / 1인</span>
                </p>
                <p className="mt-5 border-t pt-5 text-sm leading-relaxed">{festival.description}</p>
                <dl className="my-5 space-y-3 border-y py-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">운행 날짜</dt>
                    <dd>{festival.date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">가는 편 / 돌아오는 편</dt>
                    <dd>
                      {festival.time} / {festival.returnTime}
                    </dd>
                  </div>
                </dl>
                <h2 className="mb-3 text-lg font-bold">탑승 정보를 선택해 주세요</h2>
                <MobileBottomSheet
                  container={frame}
                  open={stopOpen}
                  onOpenChange={setStopOpen}
                  title="출발지 선택"
                  description="탑승할 출발지를 선택해 주세요."
                  trigger={
                    <Button variant="outline" className="h-12 w-full justify-between">
                      {stop}
                      <ChevronRight className="size-4" />
                    </Button>
                  }
                >
                  {STOPS.map((s) => (
                    <Button
                      key={s}
                      variant={stop === s ? "secondary" : "ghost"}
                      className="mb-2 h-12 w-full justify-start"
                      onClick={() => {
                        setStop(s);
                        setStopOpen(false);
                      }}
                    >
                      {s}
                    </Button>
                  ))}
                </MobileBottomSheet>
                <div className="mt-5 rounded-lg bg-secondary p-4">
                  <p className="text-sm font-semibold">
                    {stop === STOPS[0]
                      ? "한 명 더 모이면 모집 기준 충족"
                      : "이 출발지의 첫 카드를 만들어 보세요"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {stop === STOPS[0]
                      ? `${DEMO.seed}/${DEMO.threshold}명 참여 중`
                      : `1명부터 모집을 시작해요. 기준 ${DEMO.threshold}명`}
                  </p>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                  예상 요금과 일정은 가상 예시입니다. 참여는 무료이며 실제 셔틀이 운행되지 않습니다.
                </p>
              </section>
            </>
          ) : tab === "explore" ? (
            <>
              <button
                onClick={() => open("lights")}
                className="flex h-28 w-full items-center justify-between bg-secondary px-5 text-left"
              >
                <div>
                  <p className="text-xs font-medium text-primary">눈길 겨울 기획전</p>
                  <p className="mt-1 text-lg leading-snug font-bold">크리스마스, 함께 떠나요</p>
                  <p className="mt-1 text-xs text-muted-foreground">왕복 셔틀 29,000원부터</p>
                </div>
                <ChevronRight className="size-6 text-primary" />
              </button>
              <section className="py-7">
                <div className="mb-4 flex items-center justify-between px-4">
                  <h1 className="text-lg font-bold">이번 겨울 추천 셔틀</h1>
                  <span className="text-xs text-muted-foreground">가상 행사</span>
                </div>
                <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2">
                  {FESTIVALS.map((f, i) => (
                    <button
                      key={f.id}
                      onClick={() => open(f.id)}
                      className="w-40 shrink-0 snap-start text-left"
                    >
                      <FestivalPoster festival={f} className="w-full" rank={i + 1} />
                      <p className="mt-2 truncate text-sm font-semibold">{f.title}</p>
                      <p className="mt-1 text-sm font-bold">
                        {f.fare.toLocaleString()}원{" "}
                        <span className="font-normal text-muted-foreground">~</span>
                      </p>
                    </button>
                  ))}
                </div>
              </section>
              <section className="border-t-8 border-muted px-4 pt-6">
                <h2 className="mb-4 text-lg font-bold">이달의 겨울 축제</h2>
                <div className="mb-5">
                  <FilterChips
                    options={["전체", "모집 중", "크리스마스", "눈꽃 여행", "겨울 마켓"]}
                    value={filter}
                    onChange={setFilter}
                  />
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-6">
                  {FESTIVALS.filter(eligible).map((f) => (
                    <button key={f.id} onClick={() => open(f.id)} className="min-w-0 text-left">
                      <FestivalPoster festival={f} className="w-full" />
                      <p className="mt-2 text-sm leading-snug font-semibold">{f.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{f.date}</p>
                      <p className="mt-2 text-sm font-bold">
                        {f.fare.toLocaleString()}원{" "}
                        <span className="text-xs font-normal text-muted-foreground">왕복 예상</span>
                      </p>
                      <div className="mt-2">
                        <StatusBadge
                          phase={bookings.find((b) => b.festival === f.id)?.phase ?? 0}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <section className="p-4">
              <h1 className="mb-2 text-xl font-bold">
                {tab === "tickets" ? "내 탑승권" : "웨이팅 카드"}
              </h1>
              <p className="mb-5 text-sm text-muted-foreground">
                {tab === "tickets"
                  ? "확정된 시연 여정을 확인해 주세요."
                  : "모집부터 탑승 확정까지 확인해 주세요."}
              </p>
              {(tab === "tickets" ? bookings.filter((b) => b.phase === 3) : bookings).length ===
                0 && (
                <div className="py-14 text-center">
                  <Ticket className="mx-auto mb-4 size-8 text-muted-foreground" />
                  <p className="mb-5 text-sm">
                    {tab === "tickets"
                      ? "아직 확정된 탑승권이 없어요"
                      : "첫 겨울 여행을 골라보세요"}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => navigate(tab === "tickets" ? "journey" : "explore")}
                  >
                    {tab === "tickets" ? "내 여정 보기" : "축제 둘러보기"}
                  </Button>
                </div>
              )}
              <div className="space-y-5">
                {bookings
                  .filter((b) => tab !== "tickets" || b.phase === 3)
                  .map((b) => {
                    const f = FESTIVALS.find((f) => f.id === b.festival)!;
                    if (b.phase === 3)
                      return (
                        <BoardingPass
                          key={b.festival}
                          festival={f}
                          stop={b.stop}
                          onView={tab === "tickets" ? undefined : () => navigate("tickets")}
                        />
                      );
                    return (
                      <MobileCard key={b.festival} className="p-4">
                        <div className="flex gap-4">
                          <FestivalPoster festival={f} className="w-20 shrink-0" />
                          <div>
                            <StatusBadge phase={b.phase} />
                            <h2 className="mt-2 text-base font-bold">{f.title}</h2>
                            <p className="mt-2 text-xs text-muted-foreground">{f.date}</p>
                          </div>
                        </div>
                        <p className="mt-5 text-sm">
                          {b.stop} → {f.location}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {f.time} 출발 / {f.fare.toLocaleString()}원 예상
                        </p>
                        <div className="mt-5 rounded-lg bg-secondary p-4">
                          <div className="flex justify-between text-sm font-semibold">
                            <span>{PHASES[b.phase]}</span>
                            <span>
                              {b.phase === 0 ? 1 : DEMO.threshold}/{DEMO.threshold}명 참여
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label="참여 인원"
                            aria-valuemin={0}
                            aria-valuemax={DEMO.threshold}
                            aria-valuenow={b.phase === 0 ? 1 : DEMO.threshold}
                            className="mt-3 h-1.5 overflow-hidden rounded-full bg-border"
                          >
                            <div
                              className={`h-full bg-primary ${b.phase === 0 ? "w-1/8" : "w-full"}`}
                            />
                          </div>
                        </div>
                        <ol className="my-5 flex justify-between text-xs">
                          {PHASES.map((p, i) => (
                            <li
                              key={p}
                              className={
                                i <= b.phase
                                  ? "font-semibold text-primary"
                                  : "text-muted-foreground"
                              }
                            >
                              {p}
                            </li>
                          ))}
                        </ol>
                        <Button className="h-12 w-full" onClick={() => advance(b.festival)}>
                          {b.phase === 0
                            ? "동행 7명 추가하기 (시연)"
                            : b.phase === 1
                              ? "가상 기사 연결하기"
                              : "탑승 확정하기 (시연)"}
                        </Button>
                      </MobileCard>
                    );
                  })}
              </div>
            </section>
          )}
          <footer className="mt-8 border-t px-4 py-6 text-xs text-muted-foreground">
            <p>눈길 / 겨울 축제 셔틀 모바일 목업</p>
            <p className="mt-2">축제와 운행 정보는 모두 가상 예시입니다.</p>
            <Button
              size="sm"
              variant="ghost"
              className="mt-3"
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
        </div>
        {festival && (
          <div data-testid="participation-cta" className="shrink-0 border-t bg-background p-3">
            <Button
              disabled={bookings.some((b) => b.festival === festival.id)}
              onClick={join}
              className="h-12 w-full rounded-lg"
            >
              {bookings.some((b) => b.festival === festival.id)
                ? "이미 참여한 축제입니다"
                : stop === STOPS[0]
                  ? "기존 카드에 1명 참여하기"
                  : "새 웨이팅 카드 만들기"}
            </Button>
          </div>
        )}
        <nav aria-label="주 메뉴" className="grid h-16 shrink-0 grid-cols-3 border-t bg-background">
          {[
            { id: "explore", label: "축제 탐색", Icon: Compass },
            { id: "journey", label: "내 여정", Icon: BusFront },
            { id: "tickets", label: "탑승권", Icon: Ticket },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => navigate(id)}
              className={`flex flex-col items-center justify-center gap-1 text-xs ${tab === id ? "font-semibold text-foreground" : "text-muted-foreground"}`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
