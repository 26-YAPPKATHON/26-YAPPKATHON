"use client";
import { useState } from "react";
import { Plus, ArrowLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { DayCalendar, koreanDay } from "@/components/mobile/day-calendar";
import { FESTIVALS, STOPS, type Festival } from "../constants";
import { APPLICATION_DEPOSIT, serviceGroupPolicy } from "../service-policy";
import { rangeError, priceEstimate } from "../policy";
export type CreateDraft = {
  event: Festival;
  date: string;
  stop: string;
  min: number;
  max: number;
  intro: string;
};
export function CreateRecruitment({
  container,
  onSubmit,
  getPolicy,
}: {
  container: HTMLElement | null;
  onSubmit: (draft: CreateDraft) => string;
  getPolicy?: (id: string, date: string, stop: string) => { min: number; max: number };
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState("");
  const [event, setEvent] = useState<Festival | null>(null);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [day, setDay] = useState("");
  const [stop, setStop] = useState<string>(STOPS[0]);
  const { min, max } =
    getPolicy?.(event?.id || "", koreanDay(day), stop) || serviceGroupPolicy(event?.id || "", stop);
  const [intro, setIntro] = useState("");
  const [error, setError] = useState("");
  const chooseMode = (m: string) => {
    setMode(m);
    setEvent(null);
    setUrl("");
    setName("");
    setPlace("");
    setDay("");
    setError("");
    setStep(1);
  };
  const pick = (f: Festival) => {
    setEvent(f);
    setName(f.title);
    setPlace(f.location);
    setUrl(f.source);
    setDay("");
    setStep(2);
  };
  const infoError = () => {
    if (url) {
      try {
        const parsed = new URL(url);
        if (!["https:", "http:"].includes(parsed.protocol))
          return "http 또는 https 링크를 입력해 주세요.";
      } catch {
        return "올바른 행사 링크를 입력해 주세요.";
      }
    }
    return !name.trim() || !place.trim() ? "행사명과 목적지를 입력해 주세요." : "";
  };
  const total = event ? event.fare * 12 : 0;
  const estimate = priceEstimate(total, min, max);
  return (
    <MobileBottomSheet
      container={container}
      open={open}
      onOpenChange={setOpen}
      title="모집 만들기"
      description={
        step === 0
          ? "모집을 시작할 방법을 선택해 주세요."
          : step < 3
            ? "행사와 여행 날짜를 확인해 주세요."
            : "본인을 포함한 인원과 예상 분담금을 확인해 주세요."
      }
      footer={
        step === 3 ? (
          <Button
            disabled={!!rangeError(min, max)}
            className="h-12 w-full"
            onClick={() => {
              const e = event || {
                id: "custom-" + crypto.randomUUID(),
                title: name.trim(),
                location: place.trim(),
                period: koreanDay(day),
                date: koreanDay(day),
                tag: "직접 등록",
                source: url.trim(),
                credit: "",
                image: "/illustrations/winter-clay.webp",
                imageAlt: "겨울 셔틀",
                imageKind: "placeholder",
                time: "미정",
                arrivalTime: "미정",
                returnTime: "미정",
                fare: 0,
                custom: true,
              };
              const message = onSubmit({ event: e, date: koreanDay(day), stop, min, max, intro });
              setError(message);
              if (!message) {
                setOpen(false);
                setStep(0);
              }
            }}
          >
            모집 등록하기
          </Button>
        ) : undefined
      }
      trigger={
        <Button variant="ghost" className="size-11" aria-label="모집 만들기" title="모집 만들기">
          <Plus />
        </Button>
      }
    >
      {step > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="mb-3"
          onClick={() => {
            setStep(step - 1);
            setError("");
          }}
        >
          <ArrowLeft />
          이전
        </Button>
      )}
      {step === 0 ? (
        <div className="divide-y">
          <button
            className="flex h-16 w-full items-center justify-between text-left font-semibold"
            onClick={() => chooseMode("list")}
          >
            축제 목록에서 고르기
            <ChevronRight className="size-4" />
          </button>
          <button
            className="flex h-16 w-full items-center justify-between text-left font-semibold"
            onClick={() => chooseMode("link")}
          >
            행사 링크 붙여넣기
            <ChevronRight className="size-4" />
          </button>
        </div>
      ) : step === 1 && mode === "list" ? (
        <div className="divide-y">
          {FESTIVALS.map((f) => (
            <button key={f.id} onClick={() => pick(f)} className="w-full py-4 text-left">
              <p className="font-semibold">{f.title}</p>
              <p className="mt-2 text-caption text-content-subtle">
                {f.period} / {f.location}
              </p>
            </button>
          ))}
        </div>
      ) : step === 1 ? (
        <>
          <label className="text-sm">
            행사 안내 링크
            <input
              aria-label="행사 안내 링크"
              type="url"
              placeholder="https://"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setEvent(null);
                setName("");
                setPlace("");
                setDay("");
                const f = FESTIVALS.find((f) => f.source === e.target.value.trim());
                if (f) {
                  setEvent(f);
                  setName(f.title);
                  setPlace(f.location);
                }
              }}
              className="mt-2 h-12 w-full rounded-lg border px-3"
            />
          </label>
          <p className="my-3 text-caption text-content-subtle">
            알려진 행사 링크만 연결해요. 그 외 행사는 아래 정보를 직접 확인해 주세요.
          </p>
          <label className="mt-3 block text-sm">
            행사명
            <input
              aria-label="행사명"
              value={name}
              maxLength={100}
              onChange={(e) => {
                setName(e.target.value);
                if (event) setUrl("");
                setEvent(null);
                setPlace("");
                setDay("");
              }}
              className="mt-2 h-12 w-full rounded-lg border px-3"
            />
          </label>
          <label className="mt-3 block text-sm">
            목적지
            <input
              aria-label="목적지"
              value={place}
              maxLength={150}
              onChange={(e) => {
                setPlace(e.target.value);
                if (event) setUrl("");
                setEvent(null);
                setDay("");
              }}
              className="mt-2 h-12 w-full rounded-lg border px-3"
            />
          </label>
          <Button
            variant="ghost"
            size="sm"
            className="my-3"
            onClick={() => {
              setUrl("");
              setEvent(null);
              setName("");
              setPlace("");
              setDay("");
            }}
          >
            링크 없이 직접 입력
          </Button>
          <Button
            className="h-12 w-full"
            onClick={() => {
              const e = infoError();
              setError(e);
              if (!e) setStep(2);
            }}
          >
            날짜 선택하기
          </Button>
        </>
      ) : step === 2 ? (
        <>
          <p className="mb-2 font-bold">{name}</p>
          <p className="mb-4 text-caption text-content-subtle">{place}</p>
          <DayCalendar
            key={event?.id || "custom"}
            value={day}
            onChange={setDay}
            start={event?.startDate}
            end={event?.endDate}
          />
          <label className="mt-5 block text-sm">
            희망 서울 출발지
            <select
              aria-label="모집 출발지"
              value={stop}
              onChange={(e) => setStop(e.target.value)}
              className="mt-2 h-12 w-full rounded-lg border bg-surface px-3"
            >
              {STOPS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button disabled={!day} className="mt-5 h-12 w-full" onClick={() => setStep(3)}>
            모집 기준 확인하기
          </Button>
        </>
      ) : (
        <>
          <p className="font-bold">{name}</p>
          <p className="mt-2 text-caption text-content-subtle">
            {koreanDay(day)} / {stop}
          </p>
          <dl className="my-5 grid grid-cols-2 gap-3">
            <div>
              <dt className="text-sm text-content-subtle">최소 인원</dt>
              <dd className="mt-2 font-bold">{min}명</dd>
            </div>
            <div>
              <dt className="text-sm text-content-subtle">최대 인원</dt>
              <dd className="mt-2 font-bold">{max}명</dd>
            </div>
          </dl>
          <p className="mb-4 text-caption text-content-subtle">
            서비스에서 정한 모집 기준이에요. 본인을 포함한 인원이에요.
          </p>
          {rangeError(min, max) ? (
            <p className="mb-4 text-caption text-destructive">{rangeError(min, max)}</p>
          ) : (
            <div className="mb-4">
              <p className="text-xl font-bold">
                {estimate ? `1인 예상 평균 ${estimate.average.toLocaleString()}원` : "견적 대기"}
              </p>
              {estimate && (
                <p className="mt-1 text-caption text-content-subtle">
                  {estimate.count > 1
                    ? `${estimate.low.toLocaleString()}~${estimate.high.toLocaleString()}원 / `
                    : ""}
                  인원별 예상 요금의 평균
                </p>
              )}
            </div>
          )}
          <p className="mb-4 text-sm">
            신청 보증금 1인 {APPLICATION_DEPOSIT.toLocaleString()}원
            <span className="mt-1 block text-caption text-content-subtle">
              왕복 예상 분담금과 별도 / 환불과 차감 기준은 안내 예정
            </span>
          </p>
          <label className="mb-4 block text-sm">
            한 줄 소개 (선택)
            <input
              aria-label="한 줄 소개"
              value={intro}
              maxLength={80}
              onChange={(e) => setIntro(e.target.value)}
              placeholder="편하게 함께 가요"
              className="mt-2 h-12 w-full rounded-lg border px-3"
            />
          </label>
          <p className="mb-4 text-caption leading-relaxed text-content-subtle">
            동행과의 교류는 선택이에요. 최소 충족 후 모집자 직접 마감 또는 최대 도달 시 자동
            마감해요. 마감 인원이 홀수이면 마지막 신청자 1명은 미확정으로 남아요.
          </p>
        </>
      )}
      {error && (
        <p role="status" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </MobileBottomSheet>
  );
}
