"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createMemo, type CreateMemoState } from "../actions";
import { MEMO_MAX_LENGTH } from "../constants";

export function MemoForm() {
  const [state, action, pending] = useActionState<CreateMemoState, FormData>(createMemo, {});

  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          name="content"
          placeholder="메모를 입력하세요"
          aria-label="메모"
          maxLength={MEMO_MAX_LENGTH}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "저장 중" : "추가"}
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
