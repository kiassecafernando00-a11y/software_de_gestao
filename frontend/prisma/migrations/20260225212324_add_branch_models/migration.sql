-- CreateTable
CREATE TABLE "branches" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "nif" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "manager_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "branches_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Invoice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL DEFAULT 'INVOICE',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" DATETIME,
    "total" REAL NOT NULL,
    "notes" TEXT,
    "cancelled_at" DATETIME,
    "cancel_reason" TEXT,
    "client_id" TEXT,
    "customer_name" TEXT,
    "customer_nif" TEXT,
    "customer_address" TEXT,
    "user_id" TEXT,
    "session_id" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "invoice_no" TEXT,
    "hash" TEXT,
    "hash_control" TEXT DEFAULT '1',
    "previous_hash" TEXT,
    "encryption_version" TEXT NOT NULL DEFAULT '1',
    "certificate_number" TEXT,
    "series_id" TEXT,
    "source_billing" TEXT NOT NULL DEFAULT 'P',
    "is_manual" BOOLEAN NOT NULL DEFAULT false,
    "manual_series_info" TEXT,
    "system_entry_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_signed" BOOLEAN NOT NULL DEFAULT false,
    "saft_invoice_type" TEXT NOT NULL DEFAULT 'FT',
    "saft_special_regime" TEXT,
    "paid_amount" REAL NOT NULL DEFAULT 0,
    "tax_base" REAL NOT NULL DEFAULT 0,
    "tax_rate" REAL NOT NULL DEFAULT 0,
    "tax_amount" REAL NOT NULL DEFAULT 0,
    "branch_id" TEXT,
    CONSTRAINT "Invoice_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "cash_sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "document_series" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Invoice" ("cancel_reason", "cancelled_at", "certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "tax_amount", "tax_base", "tax_rate", "total", "type", "updatedAt", "user_id") SELECT "cancel_reason", "cancelled_at", "certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "tax_amount", "tax_base", "tax_rate", "total", "type", "updatedAt", "user_id" FROM "Invoice";
DROP TABLE "Invoice";
ALTER TABLE "new_Invoice" RENAME TO "Invoice";
CREATE UNIQUE INDEX "Invoice_invoice_no_key" ON "Invoice"("invoice_no");
CREATE UNIQUE INDEX "Invoice_hash_key" ON "Invoice"("hash");
CREATE INDEX "Invoice_client_id_idx" ON "Invoice"("client_id");
CREATE INDEX "Invoice_date_idx" ON "Invoice"("date");
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");
CREATE INDEX "Invoice_type_idx" ON "Invoice"("type");
CREATE INDEX "Invoice_session_id_idx" ON "Invoice"("session_id");
CREATE INDEX "Invoice_invoice_no_idx" ON "Invoice"("invoice_no");
CREATE INDEX "Invoice_hash_idx" ON "Invoice"("hash");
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
    "branch_id" TEXT,
    CONSTRAINT "Transaction_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "expenses" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_payroll_item_id_fkey" FOREIGN KEY ("payroll_item_id") REFERENCES "payroll_items" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "cash_sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Transaction" ("amount", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "purchase_id", "session_id", "status", "type", "updatedAt", "user_id") SELECT "amount", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "purchase_id", "session_id", "status", "type", "updatedAt", "user_id" FROM "Transaction";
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
    "qr_code" TEXT,
    "branch_id" TEXT,
    CONSTRAINT "User_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("address", "address_complement", "address_number", "bank_details", "birth_date", "city", "createdAt", "cv_url", "document_url", "email", "email_personal", "employee_code", "employee_only", "gender", "id", "identity_card_number", "is_employee", "job_title", "marital_status", "mobile_phone", "name", "neighborhood", "nif", "notes", "password", "phone", "photo_url", "pin", "province", "qr_code", "resetToken", "resetTokenExpiry", "role", "salary", "status", "updatedAt") SELECT "address", "address_complement", "address_number", "bank_details", "birth_date", "city", "createdAt", "cv_url", "document_url", "email", "email_personal", "employee_code", "employee_only", "gender", "id", "identity_card_number", "is_employee", "job_title", "marital_status", "mobile_phone", "name", "neighborhood", "nif", "notes", "password", "phone", "photo_url", "pin", "province", "qr_code", "resetToken", "resetTokenExpiry", "role", "salary", "status", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_pin_key" ON "User"("pin");
CREATE UNIQUE INDEX "User_qr_code_key" ON "User"("qr_code");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE TABLE "new_WorkOrder" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "description" TEXT,
    "notes" TEXT,
    "start_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deadline" DATETIME,
    "client_id" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "WorkOrder_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkOrder_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_WorkOrder" ("client_id", "createdAt", "deadline", "description", "id", "notes", "priority", "start_date", "status", "updatedAt") SELECT "client_id", "createdAt", "deadline", "description", "id", "notes", "priority", "start_date", "status", "updatedAt" FROM "WorkOrder";
DROP TABLE "WorkOrder";
ALTER TABLE "new_WorkOrder" RENAME TO "WorkOrder";
CREATE TABLE "new_cash_sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "start_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_time" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "initial_amount" REAL NOT NULL DEFAULT 0,
    "calculated_total" REAL NOT NULL DEFAULT 0,
    "declared_total" REAL,
    "difference" REAL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "cash_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "cash_sessions_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_cash_sessions" ("calculated_total", "created_at", "declared_total", "difference", "end_time", "id", "initial_amount", "start_time", "status", "updated_at", "user_id") SELECT "calculated_total", "created_at", "declared_total", "difference", "end_time", "id", "initial_amount", "start_time", "status", "updated_at", "user_id" FROM "cash_sessions";
DROP TABLE "cash_sessions";
ALTER TABLE "new_cash_sessions" RENAME TO "cash_sessions";
CREATE INDEX "cash_sessions_user_id_idx" ON "cash_sessions"("user_id");
CREATE INDEX "cash_sessions_status_idx" ON "cash_sessions"("status");
CREATE TABLE "new_expenses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "description" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "paid_amount" REAL NOT NULL DEFAULT 0,
    "due_date" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "cancelled_at" DATETIME,
    "cancel_reason" TEXT,
    "supplier_name" TEXT,
    "category" TEXT,
    "proof_url" TEXT,
    "supplier_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "expenses_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "Supplier" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "expenses_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_expenses" ("amount", "cancel_reason", "cancelled_at", "category", "created_at", "description", "due_date", "id", "paid_amount", "proof_url", "status", "supplier_id", "supplier_name", "updated_at") SELECT "amount", "cancel_reason", "cancelled_at", "category", "created_at", "description", "due_date", "id", "paid_amount", "proof_url", "status", "supplier_id", "supplier_name", "updated_at" FROM "expenses";
DROP TABLE "expenses";
ALTER TABLE "new_expenses" RENAME TO "expenses";
CREATE TABLE "new_warehouses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "location" TEXT,
    "description" TEXT,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "warehouses_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_warehouses" ("code", "created_at", "description", "id", "is_active", "is_default", "location", "name", "updated_at") SELECT "code", "created_at", "description", "id", "is_active", "is_default", "location", "name", "updated_at" FROM "warehouses";
DROP TABLE "warehouses";
ALTER TABLE "new_warehouses" RENAME TO "warehouses";
CREATE UNIQUE INDEX "warehouses_code_key" ON "warehouses"("code");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "branches_code_key" ON "branches"("code");
