-- AlterTable
ALTER TABLE "Enquiry" ADD COLUMN     "notifiedAt" TIMESTAMP(3),
ADD COLUMN     "notifyError" TEXT;

-- AlterTable
ALTER TABLE "Setting" ADD COLUMN     "notifyEmails" TEXT NOT NULL DEFAULT '';
