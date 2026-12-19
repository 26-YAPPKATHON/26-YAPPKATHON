import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma CLI(migrate 등) 설정. 앱 실행 중 연결은 src/lib/db.ts가 맡는다.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // 마이그레이션은 풀러를 거치지 않는 연결(Supabase Session pooler 또는 Direct)로 한다.
    url: process.env["DIRECT_URL"],
  },
});
