-- AlterTable
ALTER TABLE "festival_travel_packages" ADD COLUMN     "age_max" INTEGER NOT NULL DEFAULT 39,
ADD COLUMN     "age_min" INTEGER NOT NULL DEFAULT 20,
ADD COLUMN     "balance_due_at" TIMESTAMPTZ,
ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'christmas',
ADD COLUMN     "dispatch_status" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN     "stops" JSONB NOT NULL DEFAULT '[]';



-- CreateTable
CREATE TABLE "noel_accounts" (
    "id" UUID NOT NULL,
    "birth_year" INTEGER NOT NULL,
    "profile" JSONB,

    CONSTRAINT "noel_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "noel_sessions" (
    "token" TEXT NOT NULL,
    "accountId" UUID NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "noel_sessions_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "noel_applications" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "packageId" UUID NOT NULL,
    "stopId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'recruiting',
    "depositPaid" BOOLEAN NOT NULL DEFAULT true,
    "balancePaid" BOOLEAN NOT NULL DEFAULT false,
    "cancelReason" TEXT,
    "refund" TEXT,
    "seat" TEXT,
    "mateSeat" TEXT,
    "ticketReference" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "noel_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "noel_applications_ticketReference_key" ON "noel_applications"("ticketReference");

-- CreateIndex
CREATE UNIQUE INDEX "noel_applications_accountId_packageId_key" ON "noel_applications"("accountId", "packageId");

-- CreateIndex
CREATE UNIQUE INDEX "noel_applications_packageId_seat_key" ON "noel_applications"("packageId", "seat");

-- AddForeignKey
ALTER TABLE "noel_sessions" ADD CONSTRAINT "noel_sessions_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "noel_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "noel_applications" ADD CONSTRAINT "noel_applications_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "noel_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "noel_applications" ADD CONSTRAINT "noel_applications_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "festival_travel_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "noel_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "noel_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "noel_applications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE festival_travel_packages ADD CONSTRAINT noel_age_range CHECK(age_min >= 0 AND age_max >= age_min);
