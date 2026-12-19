"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";

export type CreateMemoState = { error?: string };

const MAX_LENGTH = 500;

export async function createMemo(
  _prev: CreateMemoState,
  formData: FormData,
): Promise<CreateMemoState> {
  // 서버 액션은 누구나 호출할 수 있는 공개 엔드포인트라 서버에서 다시 검사한다.
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "내용을 입력해 주세요." };
  if (content.length > MAX_LENGTH) return { error: `${MAX_LENGTH}자 이하로 입력해 주세요.` };

  await db.memo.create({ data: { content } });
  refresh();
  return {};
}
