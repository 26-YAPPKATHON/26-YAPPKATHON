"use client";

import { useState } from "react";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { BoardingMap } from "@/components/noel/boarding-map";
import { Notice } from "@/components/noel/content";
import { Button } from "@/components/ui/button";
import type { BoardingPoint } from "@/lib/boarding-points";

/** "타는 곳 지도" 버튼과, 누르면 열리는 탑승 거점 지도 시트. */
export function BoardingPointSheet({
  point,
  triggerClassName,
}: {
  point: BoardingPoint;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <MobileBottomSheet
        container={container}
        open={open}
        onOpenChange={setOpen}
        title="타는 곳"
        description={`${point.name} · ${point.exit}`}
        trigger={
          <Button variant="outline" className={triggerClassName}>
            타는 곳 지도
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <BoardingMap
            points={[point]}
            selectedId={point.id}
            label={`타는 곳 지도, ${point.name}`}
          />
          <Notice>배차 후 정확한 집결 위치와 시각을 알려드려요.</Notice>
        </div>
      </MobileBottomSheet>
      {/* 시트는 컨테이너 기준 absolute라서, 스크롤과 무관하게 화면 아래에 붙도록 화면에 고정된 틀을 준다. */}
      <div
        ref={setContainer}
        className="pointer-events-none fixed inset-0 z-50 mx-auto max-w-app overflow-hidden"
      />
    </>
  );
}
