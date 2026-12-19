"use client";

import { useState, type ReactNode } from "react";
import { MobileBottomSheet } from "@/components/mobile/mobile-controls";
import { Button } from "@/components/ui/button";

/** 탑승권 아래 버튼과, 누르면 열리는 하단 시트. */
export function TicketSheet({
  label,
  title,
  description,
  triggerClassName,
  children,
}: {
  label: string;
  title: string;
  description: string;
  triggerClassName?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <MobileBottomSheet
        container={container}
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        trigger={
          <Button variant="outline" className={triggerClassName}>
            {label}
          </Button>
        }
      >
        {children}
      </MobileBottomSheet>
      {/* 시트는 컨테이너 기준 absolute라서, 스크롤과 무관하게 화면 아래에 붙도록 화면에 고정된 틀을 준다. */}
      <div
        ref={setContainer}
        className="pointer-events-none fixed inset-0 z-50 mx-auto max-w-app overflow-hidden"
      />
    </>
  );
}
