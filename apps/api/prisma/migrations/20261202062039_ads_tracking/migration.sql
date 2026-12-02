-- CreateEnum
CREATE TYPE "HeardFrom" AS ENUM ('FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'GOOGLE', 'RECOMMENDATION', 'RETURNING', 'OTHER');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "heardFrom" "HeardFrom";

-- CreateTable
CREATE TABLE "CampaignVisit" (
    "day" DATE NOT NULL,
    "source" TEXT NOT NULL,
    "medium" TEXT NOT NULL DEFAULT '',
    "campaign" TEXT NOT NULL DEFAULT '',
    "path" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CampaignVisit_pkey" PRIMARY KEY ("day","source","medium","campaign","path")
);

-- CreateIndex
CREATE INDEX "CampaignVisit_day_idx" ON "CampaignVisit"("day");
