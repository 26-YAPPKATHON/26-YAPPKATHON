-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "memos" (
    "id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "memos_pkey" PRIMARY KEY ("id")
);


-- Supabase Data API(공개 키)로 테이블에 접근하지 못하게 막는다. Prisma는 postgres 역할이라 영향이 없다.
ALTER TABLE "memos" ENABLE ROW LEVEL SECURITY;
