import { Card, CardContent } from "@/components/ui/card";
import { getMemos } from "../queries";

export async function MemoList() {
  const memos = await getMemos();

  if (memos.length === 0) {
    return <p className="text-sm text-muted-foreground">아직 메모가 없어요.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {memos.map((memo) => (
        <li key={memo.id}>
          <Card>
            <CardContent>{memo.content}</CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
