import "server-only";
import { db } from "@/lib/db";

export function getMemos() {
  return db.memo.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
}
