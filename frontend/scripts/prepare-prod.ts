import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const DB_PATH = path.join(process.cwd(), 'prisma', 'dev.db');
const BACKUP_PATH = path.join(process.cwd(), 'prisma', 'dev.db.bak');

async function backupDatabase() {
    console.log('📦 Creating database backup...');
    if (fs.existsSync(DB_PATH)) {
        fs.copyFileSync(DB_PATH, BACKUP_PATH);
        console.log('✅ Backup created at prisma/dev.db.bak');
    } else {
        console.warn('⚠️ No database found to backup at ' + DB_PATH);
    }
}

async function restoreDatabase() {
    console.log('♻️ Restoring database from backup...');
    if (fs.existsSync(BACKUP_PATH)) {
        // Close prisma connection before overwriting
        await prisma.$disconnect();

        // Add a small delay to ensure file handle is released
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            fs.copyFileSync(BACKUP_PATH, DB_PATH);
            console.log('✅ Database restored from prisma/dev.db.bak');
            // Optional: Delete backup after restore? Better keep it just in case until manual deletion
            // fs.unlinkSync(BACKUP_PATH); 
        } catch (e) {
            console.error('❌ Failed to restore database:', e);
            process.exit(1);
        }
    } else {
        console.error('❌ No backup found at ' + BACKUP_PATH);
        process.exit(1);
    }
}

async function cleanAndSeed() {
    console.log('🧹 Cleaning database for production...');

    // Logic similar to reset-data route, but ensuring we keep structure
    // We used $transaction in the route, here we can just await sequentially or use transaction
    await prisma.$transaction(async (tx) => {
        // 1. Delete all transactional/operational data
        // Execute sequentially to avoid Foreign Key constraints

        // Level 1: Leaf Nodes (Items, Details, Histories)
        await tx.installment.deleteMany();
        await tx.invoiceItem.deleteMany();
        await tx.purchaseItem.deleteMany();
        await tx.workOrderItem.deleteMany();
        await tx.stockMovement.deleteMany();
        await tx.journalEntryLine.deleteMany();
        await tx.invoiceCancellationRequest.deleteMany();
        await tx.transaction.deleteMany(); // Connects to many
        await tx.payrollItem.deleteMany();
        try { await tx.$executeRawUnsafe('DELETE FROM saft_history'); } catch (e) { console.warn('Could not clear saft_history', e); }

        // Level 2: Documents
        await tx.invoice.deleteMany();
        await tx.purchase.deleteMany();
        await tx.workOrder.deleteMany();
        await tx.payroll.deleteMany();
        await tx.loan.deleteMany();
        await tx.expense.deleteMany();
        await tx.expenseRequest.deleteMany();
        await tx.journalEntry.deleteMany();

        // Level 3: System Logging
        await tx.auditLog.deleteMany();
        await tx.notification.deleteMany();

        // Level 4: Sessions
        await tx.cashSession.deleteMany();

        // Level 5: Catalogs & Configs
        await tx.product.deleteMany();
        await tx.service.deleteMany();
        await tx.documentSeries.deleteMany();
        await tx.apiKey.deleteMany();
        await tx.integrationConfig.deleteMany();

        // Level 6: Core Entities (Referenced by almost everything above)
        await tx.supplier.deleteMany();
        await tx.client.deleteMany();
        await tx.user.deleteMany();
        await tx.systemConfig.deleteMany();
        await tx.account.deleteMany();

        // Reset sqlite sequences if possible (raw query)
        // verify if raw query is possible with sqlite provider
        try {
            await tx.$executeRawUnsafe(`DELETE FROM sqlite_sequence`);
        } catch (e) {
            console.warn('Could not reset sqlite sequences (minor)', e);
        }
    });

    console.log('✅ Database cleaned.');

    console.log('🌱 Seeding default production data...');

    // 2. Default System Config
    await prisma.systemConfig.create({
        data: {
            companyName: 'Minha Empresa',
            currency: 'Kz',
            taxRate: 14,
            primaryColor: '#2563eb',
            secondaryColor: '#f59e0b'
        }
    });

    // 3. Create Default Admin - REMOVED for Setup Flow
    // The user will create the admin on the first run via /setup
    console.log('⏩ Skipping default admin creation (User must run Setup).');
}


const UPLOADS_PATH = path.join(process.cwd(), 'public', 'uploads');

async function cleanUploads() {
    console.log('🧹 Cleaning uploads folder...');
    if (fs.existsSync(UPLOADS_PATH)) {
        const files = fs.readdirSync(UPLOADS_PATH);
        for (const file of files) {
            if (file !== '.gitkeep') {
                try {
                    fs.unlinkSync(path.join(UPLOADS_PATH, file));
                } catch (e) {
                    console.warn(`Could not delete ${file} (might be locked or permission issue):`, e);
                }
            }
        }
    }
    console.log('✅ Uploads cleaned.');
}

async function main() {
    const args = process.argv.slice(2);
    const command = args[0];

    try {
        if (command === 'prepare') {
            await backupDatabase();
            await cleanUploads();
            await cleanAndSeed();
        } else if (command === 'restore') {
            await restoreDatabase();
        } else {
            console.log('Usage: npx tsx scripts/prepare-prod.ts [prepare|restore]');
        }
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
