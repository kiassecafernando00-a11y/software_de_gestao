-- CreateTable
CREATE TABLE "payment_terms" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "days" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "client_groups" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discount_pct" REAL NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "price_lists" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "client_group_id" TEXT NOT NULL,
    "product_id" TEXT,
    "service_id" TEXT,
    "price" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "price_lists_client_group_id_fkey" FOREIGN KEY ("client_group_id") REFERENCES "client_groups" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "price_lists_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "price_lists_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "Service" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChartOfAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "parent_id" TEXT,
    "branch_id" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ChartOfAccount_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "ChartOfAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ChartOfAccount_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "fiscal_years" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "year" INTEGER NOT NULL,
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "notes" TEXT,
    "branch_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "fiscal_years_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "accounting_periods" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fiscal_year_id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "closed_at" DATETIME,
    "closed_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "accounting_periods_fiscal_year_id_fkey" FOREIGN KEY ("fiscal_year_id") REFERENCES "fiscal_years" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cost_centers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "branch_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "cost_centers_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "fixed_assets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "purchase_date" DATETIME NOT NULL,
    "purchase_value" REAL NOT NULL,
    "usefulLife" INTEGER NOT NULL,
    "residual_value" REAL NOT NULL DEFAULT 0,
    "depreciation_method" TEXT NOT NULL DEFAULT 'LINEAR',
    "current_value" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "disposal_date" DATETIME,
    "disposal_value" REAL,
    "disposal_reason" TEXT,
    "branch_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "fixed_assets_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "depreciation_lines" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fixed_asset_id" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "book_value_end" REAL NOT NULL,
    "is_posted" BOOLEAN NOT NULL DEFAULT false,
    "posted_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "depreciation_lines_fixed_asset_id_fkey" FOREIGN KEY ("fixed_asset_id") REFERENCES "fixed_assets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "transport_guides" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "guide_no" TEXT,
    "type" TEXT NOT NULL DEFAULT 'GT',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hash" TEXT,
    "hash_control" TEXT,
    "previous_hash" TEXT,
    "certificate_number" TEXT,
    "origin_warehouse_id" TEXT,
    "destination_warehouse_id" TEXT,
    "invoice_id" INTEGER,
    "driver_name" TEXT,
    "driver_nif" TEXT,
    "vehicle_plate" TEXT,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "transport_guides_origin_warehouse_id_fkey" FOREIGN KEY ("origin_warehouse_id") REFERENCES "warehouses" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_guides_destination_warehouse_id_fkey" FOREIGN KEY ("destination_warehouse_id") REFERENCES "warehouses" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_guides_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_guides_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "promotions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discount_pct" REAL NOT NULL DEFAULT 0,
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "product_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "branch_id" TEXT,
    CONSTRAINT "promotions_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "promotions_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Client" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "nif" TEXT,
    "type" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
    "address" TEXT,
    "credit_limit" REAL NOT NULL DEFAULT 0,
    "credit_balance" REAL NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "client_group_id" TEXT,
    "payment_term_id" TEXT,
    "account_id" TEXT,
    "self_billing_indicator" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Client_client_group_id_fkey" FOREIGN KEY ("client_group_id") REFERENCES "client_groups" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Client_payment_term_id_fkey" FOREIGN KEY ("payment_term_id") REFERENCES "payment_terms" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Client" ("account_id", "address", "createdAt", "credit_limit", "email", "id", "name", "nif", "phone", "self_billing_indicator", "type", "updatedAt") SELECT "account_id", "address", "createdAt", "credit_limit", "email", "id", "name", "nif", "phone", "self_billing_indicator", "type", "updatedAt" FROM "Client";
DROP TABLE "Client";
ALTER TABLE "new_Client" RENAME TO "Client";
CREATE INDEX "Client_nif_idx" ON "Client"("nif");
CREATE INDEX "Client_name_idx" ON "Client"("name");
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
    "payment_term_id" TEXT,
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
    CONSTRAINT "Invoice_payment_term_id_fkey" FOREIGN KEY ("payment_term_id") REFERENCES "payment_terms" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "cash_sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "document_series" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Invoice" ("branch_id", "cancel_reason", "cancelled_at", "certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "tax_amount", "tax_base", "tax_rate", "total", "type", "updatedAt", "user_id") SELECT "branch_id", "cancel_reason", "cancelled_at", "certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "tax_amount", "tax_base", "tax_rate", "total", "type", "updatedAt", "user_id" FROM "Invoice";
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
    "bank_account_id" TEXT,
    "is_reconciled" BOOLEAN NOT NULL DEFAULT false,
    "chart_of_account_id" TEXT,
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
    CONSTRAINT "Transaction_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "bank_accounts" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_chart_of_account_id_fkey" FOREIGN KEY ("chart_of_account_id") REFERENCES "ChartOfAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Transaction_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Transaction" ("amount", "bank_account_id", "branch_id", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "is_reconciled", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "purchase_id", "session_id", "status", "type", "updatedAt", "user_id") SELECT "amount", "bank_account_id", "branch_id", "category", "createdAt", "date", "description", "expense_id", "id", "invoice_id", "is_reconciled", "loan_id", "origin", "payment_method", "payroll_item_id", "proof_url", "purchase_id", "session_id", "status", "type", "updatedAt", "user_id" FROM "Transaction";
DROP TABLE "Transaction";
ALTER TABLE "new_Transaction" RENAME TO "Transaction";
CREATE INDEX "Transaction_date_idx" ON "Transaction"("date");
CREATE INDEX "Transaction_type_idx" ON "Transaction"("type");
CREATE INDEX "Transaction_user_id_idx" ON "Transaction"("user_id");
CREATE INDEX "Transaction_session_id_idx" ON "Transaction"("session_id");
CREATE INDEX "Transaction_invoice_id_idx" ON "Transaction"("invoice_id");
CREATE INDEX "Transaction_chart_of_account_id_idx" ON "Transaction"("chart_of_account_id");
CREATE TABLE "new_journal_entries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "reference" TEXT,
    "status" TEXT NOT NULL DEFAULT 'POSTED',
    "entry_type" TEXT NOT NULL DEFAULT 'MANUAL',
    "period_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "journal_entries_period_id_fkey" FOREIGN KEY ("period_id") REFERENCES "accounting_periods" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_journal_entries" ("created_at", "date", "description", "id", "reference", "status", "updated_at") SELECT "created_at", "date", "description", "id", "reference", "status", "updated_at" FROM "journal_entries";
DROP TABLE "journal_entries";
ALTER TABLE "new_journal_entries" RENAME TO "journal_entries";
CREATE INDEX "journal_entries_date_idx" ON "journal_entries"("date");
CREATE TABLE "new_journal_entry_lines" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "journal_entry_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "chart_of_account_id" TEXT,
    "cost_center_id" TEXT,
    "description" TEXT,
    "debit" REAL NOT NULL DEFAULT 0,
    "credit" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "journal_entry_lines_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "journal_entries" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "journal_entry_lines_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "journal_entry_lines_chart_of_account_id_fkey" FOREIGN KEY ("chart_of_account_id") REFERENCES "ChartOfAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "journal_entry_lines_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "cost_centers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_journal_entry_lines" ("account_id", "credit", "debit", "description", "id", "journal_entry_id") SELECT "account_id", "credit", "debit", "description", "id", "journal_entry_id" FROM "journal_entry_lines";
DROP TABLE "journal_entry_lines";
ALTER TABLE "new_journal_entry_lines" RENAME TO "journal_entry_lines";
CREATE INDEX "journal_entry_lines_account_id_idx" ON "journal_entry_lines"("account_id");
CREATE INDEX "journal_entry_lines_journal_entry_id_idx" ON "journal_entry_lines"("journal_entry_id");
CREATE INDEX "journal_entry_lines_cost_center_id_idx" ON "journal_entry_lines"("cost_center_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "price_lists_client_group_id_product_id_key" ON "price_lists"("client_group_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_lists_client_group_id_service_id_key" ON "price_lists"("client_group_id", "service_id");

-- CreateIndex
CREATE UNIQUE INDEX "ChartOfAccount_code_key" ON "ChartOfAccount"("code");

-- CreateIndex
CREATE INDEX "ChartOfAccount_code_idx" ON "ChartOfAccount"("code");

-- CreateIndex
CREATE UNIQUE INDEX "fiscal_years_year_key" ON "fiscal_years"("year");

-- CreateIndex
CREATE INDEX "accounting_periods_fiscal_year_id_idx" ON "accounting_periods"("fiscal_year_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounting_periods_fiscal_year_id_month_key" ON "accounting_periods"("fiscal_year_id", "month");

-- CreateIndex
CREATE UNIQUE INDEX "cost_centers_code_key" ON "cost_centers"("code");

-- CreateIndex
CREATE UNIQUE INDEX "fixed_assets_code_key" ON "fixed_assets"("code");

-- CreateIndex
CREATE INDEX "fixed_assets_status_idx" ON "fixed_assets"("status");

-- CreateIndex
CREATE INDEX "depreciation_lines_fixed_asset_id_idx" ON "depreciation_lines"("fixed_asset_id");

-- CreateIndex
CREATE UNIQUE INDEX "transport_guides_guide_no_key" ON "transport_guides"("guide_no");

-- CreateIndex
CREATE UNIQUE INDEX "transport_guides_hash_key" ON "transport_guides"("hash");
