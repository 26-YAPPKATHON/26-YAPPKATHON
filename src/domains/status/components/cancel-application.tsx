"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cancelApplication } from "../actions";

/** 신청 취소 버튼. 한 번 더 확인한 뒤 취소한다. */
export function CancelApplication({ tripId, title }: { tripId: string; title: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="self-center text-muted-foreground underline">
          신청 취소
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>신청을 취소할까요?</DialogTitle>
          <DialogDescription className="break-keep">
            {title} 신청과 꾸민 썰매가 내 여행에서 사라져요. 보증금은 시연 결제라 실제로 오간 돈은
            없어요.
          </DialogDescription>
        </DialogHeader>
        <form action={cancelApplication} className="grid grid-cols-2 gap-2">
          <input type="hidden" name="tripId" value={tripId} />
          <DialogClose asChild>
            <Button type="button" variant="outline" size="lg">
              계속 참여하기
            </Button>
          </DialogClose>
          <ConfirmButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? "취소하고 있어요" : "신청 취소하기"}
    </Button>
  );
}
