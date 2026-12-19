"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, BusFront, Compass, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { MobileCarousel } from "@/components/mobile/mobile-carousel";
import { CheckFilter } from "@/components/mobile/line-tabs";
import { FESTIVALS, STOPS, PHASES } from "../constants";
import { useBookings, routeId, closeRoute, type Route } from "../booking-store";
import { APPLICATION_DEPOSIT, serviceGroupPolicy } from "../service-policy";
import { shareFor, priceEstimate } from "../policy";
import { tripSummary, roundTripError } from "../trip-utils";
import { FestivalHero, FestivalPoster, BoardingPass } from "./winter-ui";
import { TicketPreview } from "./ticket-preview";
import { AppFooter } from "./app-footer";

export default function WinterShuttle() {
  const { state, transact, reset } = useBookings();
  const events = [...FESTIVALS, ...state.events];
  const [participateOpen, setParticipateOpen] = useState(false);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState("explore");
  const [preview, setPreview] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [date, setDate] = useState<string>(FESTIVALS[0].date);
  const [stop, setStop] = useState<string>(STOPS[0]);
  const [onlyOpen, setOnlyOpen] = useState(false);

  const [notice, setNotice] = useState("");
  const top = () => scroll.current?.scrollTo({ top: 0 });
  const navigate = (next: string) => {
    setTab(next);
    setSelected(null);
    setNotice("");
    top();
  };
  const open = (id: string, route?: Route) => {
    const f = events.find((f) => f.id === id)!;
    setSelected(id);
    setDate(route?.date || f.date);
    const mine = state.entries.find(
      (e) => e.route === (route?.id || routeId(f.id, f.date, STOPS[0])),
    );
    setStop(mine?.preferredStop || route?.stop || STOPS[0]);
    setNotice("");
    top();
  };
  const festival = events.find((f) => f.id === selected);
  const route =
    festival && FESTIVALS.some((f) => f.id === festival.id)
      ? state.routes.find((r) => r.id === routeId(festival.id, festival.date, STOPS[0]))
      : undefined;
  const scheduleError = festival
    ? roundTripError(
        date,
        festival.time,
        route?.returnDate ?? festival.returnDate ?? "",
        festival.returnTime,
      )
    : "";
  const detailPolicy = route || serviceGroupPolicy(festival?.id || "", stop);
  const currentEntry = route ? state.entries.find((e) => e.route === route.id) : undefined;
  const register = (id: string, travelDate: string, from: string) => {
    let error = "";
    const success = transact((s) => {
      const f = FESTIVALS.find((f) => f.id === id);
      if (!(f?.pickupStops || []).includes(from)) {
        error = "희망 탑승지를 확인해 주세요.";
        return s;
      }
      const existing = s.routes.find(
        (r) => r.id === routeId(id, travelDate, STOPS[0]) && r.date === f?.date,
      );
      if (!existing) {
        error = "편성된 왕복 일정만 신청할 수 있어요.";
        return s;
      }
      const scheduleIssue = roundTripError(
        existing.date,
        f?.time || "",
        existing.returnDate ?? f?.returnDate ?? "",
        f?.returnTime || "",
      );
      if (scheduleIssue) {
        error = scheduleIssue;
        return s;
      }
      if (s.entries.some((e) => e.route === existing.id)) return s;
      if (existing.closed || existing.count >= existing.max) {
        error = "신청이 마감된 모집이에요.";
        return s;
      }
      let next = { ...existing, count: existing.count + 1 };
      if (next.count === next.max) next = closeRoute(next);
      return {
        ...s,
        routes: s.routes.map((r) => (r.id === next.id ? next : r)),
        entries: [
          ...s.entries,
          { route: next.id, order: next.count, owner: false, preferredStop: from },
        ],
      };
    });
    if (!success) {
      setNotice("브라우저 저장 공간을 확인해 주세요.");
      return;
    }
    if (error) {
      setNotice(error);
      return;
    }
    navigate("journey");
  };
  const includedEntries = state.entries.filter((e) => {
    const r = state.routes.find((r) => r.id === e.route);
    return r && r.phase === 3 && e.order <= r.confirmed;
  });
  const visibleRoutes = state.routes.filter((r) => {
    return (
      FESTIVALS.some((f) => routeId(f.id, f.date, STOPS[0]) === r.id) &&
      (!onlyOpen || (!r.closed && r.count < r.max))
    );
  });
  const rules = (min: number, max: number) => (
    <p className="text-caption leading-relaxed text-content-subtle">
      최소 {min}명, 최대 {max}명. 최소 충족 후 운영자가 마감하거나 최대 인원이 모이면 자동 마감해요.
      마감 시 홀수이면 마지막 신청자 1명은 미확정으로 남고 비용 분담과 발권에서 제외돼요.
    </p>
  );
  return (
    <div className="flex h-dvh justify-center bg-muted">
      <div
        ref={setFrame}
        data-testid="phone-frame"
        className="relative flex h-full w-full max-w-120 transform flex-col overflow-hidden bg-background pt-safe-top"
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-section">
          <button
            aria-label={selected ? "축제 목록" : "눈길 홈"}
            title={selected ? "축제 목록" : "눈길 홈"}
            onClick={() => (selected ? setSelected(null) : navigate("explore"))}
            className="flex size-11 items-center justify-center"
          >
            {selected ? <ArrowLeft className="size-5" /> : <BusFront className="size-6" />}
          </button>
        </header>
        <div
          ref={scroll}
          data-testid="phone-scroll"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          {notice && (
            <p role="status" className="p-section text-sm">
              {notice}
            </p>
          )}
          {festival ? (
            <>
              <FestivalHero festival={festival} />
              <section className="p-section">
                <h1 className="text-xl font-bold">{festival.title}</h1>
                <p className="mt-2 text-sm text-content-subtle">
                  {festival.custom ? date : festival.period}
                </p>
                <p className="mt-1 text-sm text-content-subtle">{festival.location}</p>
                <p className="mt-5 text-xl font-bold">
                  대절 총액{" "}
                  {route?.total || festival.fare * 12
                    ? `${(route?.total || festival.fare * 12).toLocaleString()}원`
                    : "견적 대기"}
                </p>
                <p className="mt-1 text-caption text-content-subtle">
                  왕복 예상 / 마감 시 확정 인원으로 균등 분담 / 입장권 별도
                </p>
                <dl className="my-5 space-y-3 border-y py-4 text-sm">
                  <div className="flex justify-between">
                    <dt>가는 편</dt>
                    <dd className="text-right">
                      {date} {festival.time}
                      <br />
                      {stop}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>오는 편</dt>
                    <dd>
                      {route?.returnDate || festival.returnDate || date} {festival.returnTime}
                      <br />
                      {festival.returnStop || festival.location}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>현지 도착 예정</dt>
                    <dd>{festival.arrivalTime}</dd>
                  </div>
                </dl>
                <h2 className="mb-3 font-bold">탑승 정보</h2>
                <select
                  aria-label="출발지 선택"
                  disabled={!!currentEntry}
                  value={stop}
                  onChange={(e) => setStop(e.target.value)}
                  className="h-12 w-full rounded-lg border bg-surface px-3"
                >
                  {(festival.pickupStops || []).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <div className="mt-5 border-t pt-4">
                  <p className="mb-3 text-sm font-semibold">
                    {route
                      ? `${route.count}/${route.max}명 / ${route.closed ? "신청 마감" : PHASES[route.phase]}`
                      : "현재 편성된 일정이 없어요"}
                  </p>
                  {route?.closed && (
                    <p className="mb-3 text-sm font-semibold">마감 확정 인원 {route.confirmed}명</p>
                  )}
                  {scheduleError && (
                    <p className="mb-3 text-sm text-destructive">{scheduleError}</p>
                  )}
                  {rules(route?.min || detailPolicy.min, route?.max || detailPolicy.max)}
                </div>
              </section>
            </>
          ) : tab === "explore" ? (
            <>
              <MobileCarousel
                label="겨울 기획전"
                items={FESTIVALS.map((f) => ({
                  id: f.id,
                  label: `${f.title} 기획전`,
                  onSelect: () => open(f.id),
                  content: (
                    <div className="relative flex h-32 items-center bg-secondary px-5 pb-3">
                      <p className="text-base leading-snug font-bold">
                        {f.id === "lights" ? (
                          <>
                            크리스마스엔
                            <br />
                            담양 산타축제로 떠나요
                          </>
                        ) : f.id === "snow" ? (
                          <>
                            눈꽃 여행은
                            <br />
                            평창 대관령으로 떠나요
                          </>
                        ) : (
                          <>
                            크리스마스 마켓은
                            <br />
                            천안에서 만나요
                          </>
                        )}
                      </p>
                      <Image
                        src={
                          f.id === "snow"
                            ? "/illustrations/winter-clay-snow.webp"
                            : f.id === "market"
                              ? "/illustrations/winter-clay-market.webp"
                              : "/illustrations/winter-clay.webp"
                        }
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        width={96}
                        height={96}
                        className="pointer-events-none absolute top-2 right-3 size-24 object-contain"
                      />
                    </div>
                  ),
                }))}
              />
              <section className="py-6">
                <div className="mb-2 flex items-center justify-between px-section">
                  <h1 className="text-lg font-bold">함께 가는 모집</h1>
                  <CheckFilter label="모집 중" checked={onlyOpen} onCheckedChange={setOnlyOpen} />
                </div>
                {visibleRoutes.length ? (
                  <MobileCarousel
                    key={String(onlyOpen)}
                    label="함께 가는 모집"
                    peek
                    items={visibleRoutes.map((r) => {
                      const f = events.find((f) => f.id === r.festival)!;
                      return {
                        id: r.id,
                        label: `${f.title} ${tripSummary(f, r.date, r.returnDate || f.returnDate || r.date)} ${r.stop} 모집`,
                        onSelect: () => open(f.id, r),
                        content: (
                          <>
                            <FestivalPoster festival={f} className="w-full" />
                            <p className="mt-2 text-sm font-semibold text-primary">
                              {r.count}/{r.max}명{r.closed ? " 신청 마감" : ""}
                            </p>
                            <p className="mt-1 truncate text-sm font-semibold">{f.title}</p>
                            <p className="mt-1 truncate text-xs text-content-subtle">
                              {tripSummary(f, r.date, r.returnDate || f.returnDate || r.date)} /{" "}
                              {r.stop}
                            </p>
                          </>
                        ),
                      };
                    })}
                  />
                ) : (
                  <p className="py-section text-caption text-content-subtle">
                    조건에 맞는 축제가 없어요.
                  </p>
                )}
              </section>
            </>
          ) : (
            <section className="p-section">
              <div className="mb-5 flex items-center justify-between">
                <h1 className="text-xl font-bold">{tab === "tickets" ? "내 탑승권" : "내 여정"}</h1>
                {tab === "tickets" && (
                  <div aria-label="탑승권 상태 미리보기" className="flex rounded-lg bg-muted p-1">
                    {[false, true].map((after) => (
                      <button
                        key={String(after)}
                        aria-pressed={(preview ?? includedEntries.length > 0) === after}
                        onClick={() => setPreview(after)}
                        className={`rounded-md px-3 py-2 text-xs ${(preview ?? includedEntries.length > 0) === after ? "bg-surface font-semibold text-content" : "text-content-subtle"}`}
                      >
                        {after ? "확정 후" : "확정 전"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {tab === "tickets" && (preview !== null || includedEntries.length === 0) ? (
                <TicketPreview
                  after={preview ?? false}
                  container={frame}
                  pending={
                    preview === null && state.entries[0]
                      ? (() => {
                          const r = state.routes.find((r) => r.id === state.entries[0].route)!;
                          const f = events.find((f) => f.id === r.festival)!;
                          return {
                            title: f.title,
                            date: r.date,
                            stop: state.entries[0].preferredStop || r.stop,
                            schedule: `가는 편 ${f.time} / 오는 편 ${r.returnDate || f.returnDate} ${f.returnTime} ${f.returnStop || f.location}`,
                            count: r.count,
                            max: r.max,
                            state: r.closed
                              ? state.entries[0].order > r.confirmed
                                ? "미확정"
                                : "배차 대기"
                              : "모집 중",
                          };
                        })()
                      : undefined
                  }
                />
              ) : null}
              {tab !== "tickets" && state.entries.length === 0 && (
                <div className="py-12 text-center">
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
              <div className="divide-y">
                {(tab === "tickets"
                  ? preview !== null
                    ? []
                    : includedEntries
                  : state.entries
                ).map((e) => {
                  const r = state.routes.find((r) => r.id === e.route);
                  if (!r) return null;
                  const f = events.find((f) => f.id === r.festival)!;
                  const excluded = r.closed && e.order > r.confirmed;
                  const amount = r.closed
                    ? shareFor(r.total, r.confirmed, e.order)
                    : priceEstimate(r.total, r.min, r.max)?.average || 0;
                  if (r.phase === 3 && !excluded)
                    return (
                      <div key={r.id} className="py-5">
                        <p className="mb-3 text-sm">확정 분담금 {amount.toLocaleString()}원</p>
                        <BoardingPass
                          festival={{ ...f, returnDate: r.returnDate || f.returnDate }}
                          stop={e.preferredStop || r.stop}
                          date={r.date}
                          container={frame}
                          participants={r.confirmed}
                          festive={tab === "tickets"}
                          onView={tab === "tickets" ? undefined : () => navigate("tickets")}
                        />
                      </div>
                    );
                  return (
                    <article key={r.id} className="py-5">
                      <h2 className="text-lg font-bold">{f.title}</h2>
                      <p className="mt-2 text-sm text-content-subtle">
                        {tripSummary(f, r.date, r.returnDate || f.returnDate || r.date)} / {r.stop}
                      </p>
                      <p className="mt-2 text-sm">
                        희망 탑승지 {e.preferredStop || r.stop} / {f.time} 출발 / {f.returnTime}{" "}
                        귀가 / {f.returnStop || f.location}
                      </p>
                      <div className="my-4 border-y py-4">
                        <p className="flex justify-between text-sm font-semibold">
                          <span>{excluded ? "미확정" : PHASES[r.phase]}</span>
                          <span>
                            {r.count}/{r.max}명 참여
                          </span>
                        </p>
                        <progress
                          aria-label="참여 인원"
                          value={r.count}
                          max={r.max}
                          className="mt-3 h-1.5 w-full progress-count"
                        />
                        <p className="mt-2 text-caption text-content-subtle">
                          최소 {r.min}명 / 최대 {r.max}명
                        </p>
                      </div>
                      <p className="text-sm">
                        대절 총액 {r.total ? r.total.toLocaleString() + "원" : "견적 대기"}
                      </p>
                      <p className="mt-2 text-sm">
                        {r.closed
                          ? `확정 분담 인원 ${r.confirmed}명`
                          : "최종 분담 인원은 모집 마감 시 정해져요."}
                      </p>
                      <p className="mt-2 text-sm">
                        {excluded
                          ? "비용 분담과 발권 대상이 아니에요."
                          : r.total
                            ? `${r.closed ? "확정" : "1인 예상 평균"} 분담금 ${amount.toLocaleString()}원`
                            : "견적 대기"}
                      </p>
                      {r.closed && r.count % 2 === 1 && (
                        <p className="mt-3 text-caption text-content-subtle">
                          마지막 신청자 1명은 미확정으로 남아요.
                        </p>
                      )}
                      <p className="mt-2 text-caption text-content-subtle">
                        원 단위 나머지는 신청 순서대로 1원씩 나눠 총액과 일치해요.
                      </p>
                      <p className="my-4 text-caption leading-relaxed text-content-subtle">
                        {!r.closed
                          ? "참여 신청이 완료됐어요. 운영자가 모집을 마감하거나 최대 인원이 모일 때까지 기다려 주세요."
                          : excluded
                            ? "이번 운행의 확정 명단에 포함되지 않았어요."
                            : "기사님과 차량이 정해지면 탑승권에서 확인할 수 있어요."}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
          <AppFooter
            container={frame}
            festival={festival}
            onReset={() => {
              reset();
              navigate("explore");
            }}
          />
        </div>
        {festival && (
          <div data-testid="participation-cta" className="shrink-0 border-t bg-surface p-3">
            {currentEntry ? (
              <Button className="h-12 w-full" onClick={() => navigate("journey")}>
                내 여정 확인
              </Button>
            ) : (
              <MobileBottomSheet
                container={frame}
                open={participateOpen}
                onOpenChange={setParticipateOpen}
                title="참여 신청"
                description="신청할 여정을 확인해 주세요."
                footer={
                  <Button
                    className="h-12 w-full"
                    disabled={!!scheduleError}
                    onClick={() => {
                      register(festival.id, date, stop);
                      setParticipateOpen(false);
                    }}
                  >
                    참여 신청하기
                  </Button>
                }
                trigger={
                  <Button
                    className="h-12 w-full"
                    disabled={!route || route.closed || !!scheduleError}
                  >
                    {route?.closed
                      ? "신청 마감"
                      : route
                        ? "기존 모집에 참여하기"
                        : "편성 일정 없음"}
                  </Button>
                }
              >
                <h2 className="text-lg font-bold">{festival.title}</h2>
                <p className="mt-3 text-sm">
                  {tripSummary(festival, date, route?.returnDate || festival.returnDate || date)}
                </p>
                <p className="mt-2 text-sm">
                  가는 편 {date} {festival.time} / {stop}
                </p>
                <p className="mt-2 text-sm">
                  오는 편 {route?.returnDate ?? festival.returnDate} {festival.returnTime} /{" "}
                  {festival.returnStop || festival.location}
                </p>
                <p className="my-4 text-lg font-bold">
                  {route?.total || festival.fare
                    ? `대절 총액 ${(route?.total || festival.fare * 12).toLocaleString()}원`
                    : "견적 대기"}
                </p>
                {(() => {
                  const estimate = priceEstimate(
                    route?.total || festival.fare * 12,
                    route?.min || detailPolicy.min,
                    route?.max || detailPolicy.max,
                  );
                  return estimate ? (
                    <p className="mb-4 text-sm">
                      1인 예상 평균 {estimate.average.toLocaleString()}원
                      {estimate.count > 1 && (
                        <span className="mt-1 block text-caption text-content-subtle">
                          {estimate.low.toLocaleString()}~{estimate.high.toLocaleString()}원 /
                          인원별 예상 요금의 평균
                        </span>
                      )}
                    </p>
                  ) : null;
                })()}
                {rules(route?.min || detailPolicy.min, route?.max || detailPolicy.max)}
                <p className="my-4 text-sm">
                  신청 보증금 1인 {APPLICATION_DEPOSIT.toLocaleString()}원
                  <span className="mt-1 block text-caption text-content-subtle">
                    왕복 예상 분담금과 별도 / 환불과 차감 기준은 안내 예정
                  </span>
                </p>
                <p className="my-4 text-caption text-content-subtle">
                  신청 후에도 배차 전에는 미확정이에요. 동행과의 교류는 선택이에요.
                </p>
              </MobileBottomSheet>
            )}
          </div>
        )}
        <nav
          aria-label="주 메뉴"
          className="box-content grid h-16 shrink-0 grid-cols-3 border-t bg-surface pb-safe-bottom"
        >
          {[
            { id: "explore", label: "축제 탐색", Icon: Compass },
            { id: "journey", label: "내 여정", Icon: BusFront },
            { id: "tickets", label: "탑승권", Icon: Ticket },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => navigate(id)}
              className={`flex flex-col items-center justify-center gap-1 text-xs ${tab === id ? "font-semibold text-primary" : "text-content-subtle"}`}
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
