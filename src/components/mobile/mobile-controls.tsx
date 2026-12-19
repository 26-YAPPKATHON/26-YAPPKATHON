"use client";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export function MobileCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={`gap-0 overflow-hidden rounded-xl bg-surface py-0 text-content shadow-none ${className}`}
    >
      {children}
    </Card>
  );
}
export function MobileBottomSheet({
  container,
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  footer,
}: {
  container: HTMLElement | null;
  trigger: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  footer?: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        container={container}
        side="bottom"
        className="absolute max-h-3/4 rounded-t-2xl pb-safe-bottom"
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-section pb-6">
          {children}
        </div>
        {footer && <div className="shrink-0 border-t bg-surface px-section py-3">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}
