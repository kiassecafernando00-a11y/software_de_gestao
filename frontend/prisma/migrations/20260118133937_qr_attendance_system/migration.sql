/*
  Warnings:

  - A unique constraint covering the columns `[qr_code]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN "qr_code" TEXT;

-- AlterTable
ALTER TABLE "time_entries" ADD COLUMN "check_in_method" TEXT;
ALTER TABLE "time_entries" ADD COLUMN "check_out_method" TEXT;
ALTER TABLE "time_entries" ADD COLUMN "device_info" TEXT;
ALTER TABLE "time_entries" ADD COLUMN "ip_address" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_absences" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "document" TEXT,
    "approved_by" TEXT,
    "approved_at" DATETIME,
    "is_automatic" BOOLEAN NOT NULL DEFAULT false,
    "justification" TEXT,
    "justified_at" DATETIME,
    "justified_by" TEXT,
    "reviewed_by" TEXT,
    "reviewed_at" DATETIME,
    "review_notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "absences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_absences" ("approved_at", "approved_by", "created_at", "document", "end_date", "id", "reason", "start_date", "status", "type", "updated_at", "user_id") SELECT "approved_at", "approved_by", "created_at", "document", "end_date", "id", "reason", "start_date", "status", "type", "updated_at", "user_id" FROM "absences";
DROP TABLE "absences";
ALTER TABLE "new_absences" RENAME TO "absences";
CREATE INDEX "absences_user_id_idx" ON "absences"("user_id");
CREATE INDEX "absences_status_idx" ON "absences"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "User_qr_code_key" ON "User"("qr_code");
