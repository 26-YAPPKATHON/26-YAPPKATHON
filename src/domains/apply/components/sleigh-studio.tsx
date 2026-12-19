"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Studio from "@/components/sleigh/sleigh-app";
import { routes } from "@/lib/routes";
import { saveDraft } from "@/lib/sleigh-draft";

const noSubscribe = () => () => {};

/** 05 신청 전 썰매 꾸미기. 완성한 썰매는 초안으로 두고 신청 화면에서 함께 보낸다. */
export function SleighStudio({ tripId }: { tripId: string }) {
  const router = useRouter();
  // 초안은 브라우저에만 있다. 서버 화면과 어긋나지 않게 브라우저에서만 그린다.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  if (!ready) {
    return (
      <p role="status" className="grid place-items-center text-caption text-muted-foreground">
        썰매를 준비하고 있어요
      </p>
    );
  }

  return (
    <Studio
      remote={false}
      disabled={false}
      draft={{
        trip: tripId,
        back: () => router.push(routes.trip(tripId)),
        title: (
          <>
            서로의 취향이 만나는
            <br />
            크리스마스
          </>
        ),
        description: (
          <>
            좋아하는 오너먼트로 나만의 썰매를 꾸며 보세요
            <br />
            나와 닮은 취향의 누군가가 옆자리에 찾아와요
          </>
        ),
      }}
      onHang={(config) => {
        saveDraft(tripId, config, true);
        router.push(routes.apply(tripId));
      }}
    />
  );
}
