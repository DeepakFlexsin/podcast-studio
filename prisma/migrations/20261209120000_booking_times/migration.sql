-- AlterTable
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "startTime" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "endTime" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Booking_talentId_eventDate_idx" ON "Booking"("talentId", "eventDate");
