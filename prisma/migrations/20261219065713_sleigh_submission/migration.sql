-- CreateTable
CREATE TABLE "noel_sleigh_submissions" (
    "applicationId" UUID NOT NULL,
    "decorations" JSONB NOT NULL,
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "noel_sleigh_submissions_pkey" PRIMARY KEY ("applicationId")
);


ALTER TABLE "noel_sleigh_submissions" ADD CONSTRAINT "noel_sleigh_submissions_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "noel_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "noel_sleigh_submissions" ENABLE ROW LEVEL SECURITY;
