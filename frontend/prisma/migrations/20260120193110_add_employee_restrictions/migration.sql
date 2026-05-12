/*
  Warnings:

  - You are about to drop the column `name` on the `document_templates` table. All the data in the column will be lost.
  - Added the required column `title` to the `document_templates` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "payrolls_month_year_key";

-- AlterTable
ALTER TABLE "purchase_items" ADD COLUMN "category" TEXT;

-- AlterTable
ALTER TABLE "system_config" ADD COLUMN "local_backup_path" TEXT;

-- AlterTable
ALTER TABLE "time_entries" ADD COLUMN "early_exit_hours" REAL DEFAULT 0;
ALTER TABLE "time_entries" ADD COLUMN "late_hours" REAL DEFAULT 0;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "payment_method" TEXT NOT NULL DEFAULT 'CASH',
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "proof_url" TEXT,
    "origin" TEXT NOT NULL DEFAULT 'MANUAL',
    "user_id" TEXT,
    "invoice_id" INTEGER,
    "expense_id" TEXT,
    "loan_id" TEXT,
    "purchase_id" TEXT,
    "payroll_item_id" TEXT,
    "session_id" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Transaction_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "expenses" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_payroll_item_id_fkey" FOREIGN KEY ("payroll_item_id") REFERENCES "payroll_items" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "cash_sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Transaction" ("amount", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "session_id", "status", "type", "updatedAt", "user_id") SELECT "amount", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "session_id", "status", "type", "updatedAt", "user_id" FROM "Transaction";
DROP TABLE "Transaction";
ALTER TABLE "new_Transaction" RENAME TO "Transaction";
CREATE INDEX "Transaction_date_idx" ON "Transaction"("date");
CREATE INDEX "Transaction_type_idx" ON "Transaction"("type");
CREATE INDEX "Transaction_user_id_idx" ON "Transaction"("user_id");
CREATE INDEX "Transaction_session_id_idx" ON "Transaction"("session_id");
CREATE INDEX "Transaction_invoice_id_idx" ON "Transaction"("invoice_id");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "pin" TEXT,
    "is_employee" BOOLEAN NOT NULL DEFAULT false,
    "employee_only" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "resetToken" TEXT,
    "resetTokenExpiry" DATETIME,
    "nif" TEXT,
    "identity_card_number" TEXT,
    "job_title" TEXT,
    "phone" TEXT,
    "mobile_phone" TEXT,
    "email_personal" TEXT,
    "address" TEXT,
    "address_number" TEXT,
    "address_complement" TEXT,
    "neighborhood" TEXT,
    "city" TEXT,
    "province" TEXT,
    "birth_date" DATETIME,
    "gender" TEXT,
    "marital_status" TEXT,
    "employee_code" TEXT,
    "notes" TEXT,
    "salary" REAL NOT NULL DEFAULT 0,
    "bank_details" TEXT,
    "photo_url" TEXT,
    "document_url" TEXT,
    "cv_url" TEXT,
    "qr_code" TEXT
);
INSERT INTO "new_User" ("address", "address_complement", "address_number", "bank_details", "birth_date", "city", "createdAt", "cv_url", "document_url", "email", "email_personal", "employee_code", "gender", "id", "identity_card_number", "job_title", "marital_status", "mobile_phone", "name", "neighborhood", "nif", "notes", "password", "phone", "photo_url", "province", "qr_code", "resetToken", "resetTokenExpiry", "role", "salary", "status", "updatedAt") SELECT "address", "address_complement", "address_number", "bank_details", "birth_date", "city", "createdAt", "cv_url", "document_url", "email", "email_personal", "employee_code", "gender", "id", "identity_card_number", "job_title", "marital_status", "mobile_phone", "name", "neighborhood", "nif", "notes", "password", "phone", "photo_url", "province", "qr_code", "resetToken", "resetTokenExpiry", "role", "salary", "status", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_pin_key" ON "User"("pin");
CREATE UNIQUE INDEX "User_qr_code_key" ON "User"("qr_code");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE TABLE "new_document_templates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL DEFAULT 'CUSTOM',
    "content" TEXT,
    "category" TEXT DEFAULT 'GERAL',
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "variables" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_document_templates" ("content", "created_at", "id", "is_active", "type", "updated_at", "variables") SELECT "content", "created_at", "id", "is_active", "type", "updated_at", "variables" FROM "document_templates";
DROP TABLE "document_templates";
ALTER TABLE "new_document_templates" RENAME TO "document_templates";
CREATE TABLE "new_loans" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" REAL NOT NULL,
    "interest" REAL NOT NULL DEFAULT 0,
    "total" REAL NOT NULL,
    "paid_amount" REAL NOT NULL DEFAULT 0,
    "monthly_payment" REAL NOT NULL DEFAULT 0,
    "installments_count" INTEGER NOT NULL DEFAULT 1,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "borrowerType" TEXT NOT NULL DEFAULT 'CLIENT',
    "borrower_name" TEXT NOT NULL,
    "client_id" TEXT,
    "employee_id" TEXT,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "loans_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "loans_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_loans" ("amount", "borrowerType", "borrower_name", "client_id", "created_at", "date", "due_date", "employee_id", "id", "interest", "notes", "paid_amount", "status", "total", "updated_at") SELECT "amount", "borrowerType", "borrower_name", "client_id", "created_at", "date", "due_date", "employee_id", "id", "interest", "notes", "paid_amount", "status", "total", "updated_at" FROM "loans";
DROP TABLE "loans";
ALTER TABLE "new_loans" RENAME TO "loans";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
