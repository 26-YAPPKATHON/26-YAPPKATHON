"use server";

import { redirect, RedirectType } from "next/navigation";
import { getMyApplication, saveMyApplication } from "@/lib/my-application";
import { routes } from "@/lib/routes";
import { validConfig } from "@/lib/sleigh-config";
import { boardingPointsIn, DEPOSIT_KRW, type ApplyState } from "./constants";
import { getApplyTrip } from "./queries";

function parseSleigh(raw: FormDataEntryValue | null) {
  try {
    const value: unknown = JSON.parse(String(raw));
    return validConfig(value) ? value : null;
  } catch {
    return null;
  }
}

/** 1인 신청과 보증금 결제(시연). 실제 결제는 하지 않는다. */
export async function applySolo(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  // 서버 액션은 공개 엔드포인트라 화면에서 막은 것도 모두 다시 검사한다.
  if (formData.get("agree") !== "on") return { error: "안내를 읽고 확인에 체크해 주세요." };

  const sleigh = parseSleigh(formData.get("sleigh"));
  if (!sleigh) return { error: "썰매를 먼저 꾸며 주세요." };

  const trip = await getApplyTrip(String(formData.get("tripId") ?? ""));
  if (!trip) return { error: "여행을 찾을 수 없어요." };

  // 이미 신청했으면 보증금을 다시 받지 않고 현황으로 보낸다.
  if (!(await getMyApplication(trip.id))) {
    if (!trip.open) return { error: "모집이 마감돼 신청할 수 없어요." };

    const stopId = formData.get("stopId");
    const stop = boardingPointsIn(trip.departureRegion).find((p) => p.id === stopId);
    if (!stop) return { error: "탑승 거점을 다시 골라 주세요." };

    await saveMyApplication({
      tripId: trip.id,
      stopId: stop.id,
      // 쿠키가 커지지 않게 좌표는 정수로 둔다.
      sleigh: sleigh.map(({ id, x, y }) => ({ id, x: Math.round(x), y: Math.round(y) })),
      appliedAt: new Date().toISOString(),
      depositKrw: DEPOSIT_KRW,
    });
  }

  redirect(routes.status(trip.id), RedirectType.replace);
}
