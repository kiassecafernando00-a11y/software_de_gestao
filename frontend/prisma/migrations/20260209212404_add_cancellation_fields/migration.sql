-- AlterTable
ALTER TABLE "expenses" ADD COLUMN "cancel_reason" TEXT;
ALTER TABLE "expenses" ADD COLUMN "cancelled_at" DATETIME;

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
    CONSTRAINT "Invoice_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "cash_sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Invoice_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "document_series" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Invoice" ("certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "total", "type", "updatedAt", "user_id") SELECT "certificate_number", "client_id", "createdAt", "customer_address", "customer_name", "customer_nif", "date", "due_date", "encryption_version", "hash", "hash_control", "id", "invoice_no", "is_manual", "is_signed", "manual_series_info", "notes", "paid_amount", "previous_hash", "saft_invoice_type", "saft_special_regime", "series_id", "session_id", "source_billing", "status", "system_entry_date", "total", "type", "updatedAt", "user_id" FROM "Invoice";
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
CREATE TABLE "new_InvoiceItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invoice_id" INTEGER NOT NULL,
    "product_id" TEXT,
    "service_id" TEXT,
    "description" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" REAL NOT NULL,
    "discount" REAL NOT NULL DEFAULT 0,
    "total" REAL NOT NULL,
    "tax_rate" REAL NOT NULL DEFAULT 0,
    "tax_amount" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "InvoiceItem_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InvoiceItem_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "InvoiceItem_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "Service" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_InvoiceItem" ("description", "discount", "id", "invoice_id", "product_id", "quantity", "service_id", "total", "unit_price") SELECT "description", "discount", "id", "invoice_id", "product_id", "quantity", "service_id", "total", "unit_price" FROM "InvoiceItem";
DROP TABLE "InvoiceItem";
ALTER TABLE "new_InvoiceItem" RENAME TO "InvoiceItem";
CREATE INDEX "InvoiceItem_invoice_id_idx" ON "InvoiceItem"("invoice_id");
CREATE INDEX "InvoiceItem_product_id_idx" ON "InvoiceItem"("product_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
