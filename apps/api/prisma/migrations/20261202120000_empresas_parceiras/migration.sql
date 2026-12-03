-- CreateTable
CREATE TABLE "site_partners" (
    "id" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updated_by" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_partners_pkey" PRIMARY KEY ("id")
);