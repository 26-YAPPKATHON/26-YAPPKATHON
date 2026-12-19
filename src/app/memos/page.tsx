import { connection } from "next/server";
import { MemoForm } from "@/domains/memos/components/memo-form";
import { MemoList } from "@/domains/memos/components/memo-list";

// 예시 페이지: 서버 컴포넌트에서 읽고(MemoList), 서버 액션으로 쓴다(MemoForm).
export default async function MemosPage() {
  // 빌드 때가 아니라 요청 때 DB를 읽는다.
  await connection();

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">메모</h1>
      <MemoForm />
      <MemoList />
    </main>
  );
}
