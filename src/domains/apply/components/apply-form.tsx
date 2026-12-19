"use client";

import { startTransition, useActionState, useEffect, useState, type ReactNode } from "react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { BottomActionBar } from "@/components/noel/app-shell";
import { OptionCard, Section } from "@/components/noel/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup } from "@/components/ui/radio-group";
import type { BoardingPoint } from "@/lib/boarding-points";
import { routes } from "@/lib/routes";
import { readDraft, saveDraft } from "@/lib/sleigh-draft";
import { applySolo } from "../actions";
import type { ApplyState } from "../constants";

/** 거점 선택, 확인 체크, 결제 버튼. children은 거점과 체크 사이의 안내(결제 금액, 확인 사항)다. */
export function ApplyForm({
  tripId,
  points,
  defaultStopId,
  children,
}: {
  tripId: string;
  points: readonly BoardingPoint[];
  defaultStopId: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [stopId, setStopId] = useState(defaultStopId);
  const [agreed, setAgreed] = useState(false);

  // 썰매 없이 주소로 바로 들어오면 먼저 꾸미게 한다.
  useEffect(() => {
    if (!readDraft(tripId).config.length) router.replace(routes.sleigh(tripId));
  }, [router, tripId]);

  const [state, submit, pending] = useActionState<ApplyState, FormData>(async (prev, formData) => {
    const { config } = readDraft(tripId);
    if (!config.length) {
      router.replace(routes.sleigh(tripId));
      return prev;
    }
    formData.set("sleigh", JSON.stringify(config));
    try {
      return await applySolo(prev, formData);
    } catch (error) {
      try {
        // 신청에 성공하면 서버 액션이 redirect를 던진다. 이때만 초안을 지우고 그대로 넘긴다.
        unstable_rethrow(error);
      } catch (redirectError) {
        saveDraft(tripId, []);
        throw redirectError;
      }
      return { error: "신청하지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
  }, {});

  return (
    <form
      className="flex flex-1 flex-col"
      // form action으로 넘기면 실패했을 때 React가 고른 값을 초기화해서 직접 보낸다.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
    >
      <input type="hidden" name="tripId" value={tripId} />
      <div className="flex flex-col gap-5 px-page pt-5 pb-4">
        <Section title="어디에서 탈까요?" description="확정 위치와 시각은 배차 후에 알려드려요.">
          {points.length > 0 ? (
            <RadioGroup
              name="stopId"
              value={stopId}
              onValueChange={setStopId}
              aria-label="탑승 거점"
              className="gap-2"
            >
              {points.map((point) => (
                <OptionCard
                  key={point.id}
                  value={point.id}
                  label={point.name}
                  description={point.exit}
                />
              ))}
            </RadioGroup>
          ) : (
            <Badge variant="pending">탑승 거점 미정</Badge>
          )}
        </Section>

        {children}

        <label className="flex min-h-11 items-center gap-2.5 text-body">
          <Checkbox
            name="agree"
            className="size-5"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
          />
          위 내용을 확인했어요
        </label>
      </div>

      <BottomActionBar>
        {state.error && !pending && (
          <p role="alert" className="text-caption text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" size="cta" disabled={!agreed || !stopId || pending}>
          {pending ? "결제하고 있어요" : "보증금 결제하기"}
        </Button>
      </BottomActionBar>
    </form>
  );
}
