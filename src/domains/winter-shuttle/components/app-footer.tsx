"use client";
import { festivalMedia } from "@/lib/festival-media";
import { useState } from "react";
import { BusFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { APPLICATION_DEPOSIT } from "../service-policy";
import type { Festival } from "../constants";
const topics = {
  "이용 안내": [
    "참여를 신청한 뒤 차량과 기사님이 정해지면 탑승이 확정돼요.",
    "눈길이 편성한 왕복 일정과 희망 탑승지를 확인하고 1인 참여를 신청해요. 서비스에서 최소와 최대 인원(최대 28명)을 정해요. 마지막 홀수 신청자를 제외해도 최소를 채우면 운영자가 직접 마감할 수 있고, 최대 도달 시 자동 마감돼요. 최종 명단과 비용을 정한 뒤 희망 탑승지를 고려해 기사님을 연결해요.",
  ],
  "요금과 환불": [
    "대절 총액을 최종 확정 인원으로 균등 분담해요. 원 단위 나머지는 신청 순서대로 1원씩 나누고, 홀수 마지막 신청자는 미확정으로 남아 비용 분담과 발권에서 제외돼요. 축제 입장권은 별도예요.",
    `신청 보증금은 1인 ${APPLICATION_DEPOSIT.toLocaleString()}원이며 왕복 분담금과 별도예요. 환불과 차감 및 변경, 취소 조건은 정해지지 않아 실제 결제 전 확인할 항목을 준비하고 있어요.`,
  ],
  "탑승 안내": [
    "배차 확정 뒤 자동 배정된 좌석과 탑승권이 표시돼요. 출발 시간과 장소, 내 좌석, QR과 귀가편 시간을 확인해 주세요.",
    "현장에서는 개별 관람이 가능하고 동행과의 교류는 선택이에요. 이동 전 소지품을 챙겨 주세요.",
  ],
  "이용 도움말": [
    "참여한 왕복 일정과 희망 탑승지, 인원 기준, 신청 순서와 상태를 이 브라우저에 저장해요. 다른 기기나 브라우저와 자동 공유되지 않아요.",
    "내 여정에서 참여 상태를 확인할 수 있어요. 아래 초기화로 저장한 모집과 참여 내역을 지울 수 있어요.",
  ],
} as const;
export function AppFooter({
  container,
  festival,
  onReset,
}: {
  container: HTMLElement | null;
  festival?: Festival;
  onReset: () => void;
}) {
  const media = festival && !festival.custom ? festivalMedia(festival.title) : undefined;
  const [topic, setTopic] = useState<keyof typeof topics>("이용 안내");
  const [open, setOpen] = useState(false);
  return (
    <footer className="mt-8 border-t bg-surface px-section py-7 text-content-subtle">
      <p className="mb-4 flex items-center gap-2 text-lg font-bold">
        <BusFront className="size-6" />
        눈길
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {(Object.keys(topics) as (keyof typeof topics)[]).map((name, i) => (
          <div key={name} className="flex items-center gap-3">
            {i > 0 && <span aria-hidden="true" className="h-3 border-l" />}
            <MobileBottomSheet
              container={container}
              open={open && topic === name}
              onOpenChange={(value) => {
                setTopic(name);
                setOpen(value);
              }}
              title={name}
              description="눈길 이용에 필요한 안내입니다."
              trigger={<button className="py-2 text-xs">{name}</button>}
            >
              <div className="space-y-4 text-sm leading-relaxed">
                {topics[name].map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {name === "이용 도움말" && (
                <Button
                  variant="outline"
                  className="mt-5 h-12 w-full"
                  onClick={() => {
                    if (window.confirm("저장한 모든 여정을 지울까요?")) {
                      onReset();
                      setOpen(false);
                    }
                  }}
                >
                  초기화
                </Button>
              )}
            </MobileBottomSheet>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed">
        서울에서 지역 축제까지 함께 가는 눈길.
        <br />
        여행지에서의 관람과 동행은 자유롭게 선택해요.
      </p>
      {media && (
        <p className="mt-3 text-xs">
          자료사진{" "}
          <a href={media.source} className="underline">
            {media.author}
          </a>{" "}
          /{" "}
          <a href={media.licenseUrl} className="underline">
            {media.license}
          </a>{" "}
          / 축소, WebP 변환과 화면 자르기
        </p>
      )}
      {festival?.source && /^https?:\/\//.test(festival.source) && (
        <a
          href={festival.source}
          target="_blank"
          rel="noreferrer"
          className="mt-4 block text-xs underline"
        >
          행사 안내 페이지
        </a>
      )}
    </footer>
  );
}
