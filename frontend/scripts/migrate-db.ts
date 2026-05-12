import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'prisma', 'dev.db');

async function migrateDatabase() {
    console.log('🔄 Checking database...');

    // Check if database exists
    if (!fs.existsSync(DB_PATH)) {
        console.log('📝 No database found. Creating fresh database...');
    } else {
        console.log('✅ Database found. Checking for pending migrations...');
    }

    try {
        // Run migrations
        console.log('⚙️ Running migrations...');
        execSync('npx prisma migrate deploy', {
            stdio: 'inherit',
            cwd: process.cwd()
        });

        console.log('✅ Database is up to date!');

        // Verify database connectivity
        const prisma = new PrismaClient();
        await prisma.$connect();
        console.log('✅ Database connection successful!');
        await prisma.$disconnect();

        return true;
    } catch (error) {
        console.error('❌ Migration failed:', error);
        return false;
    }
}

migrateDatabase()
    .then((success) => {
        process.exit(success ? 0 : 1);
    })
    .catch((error) => {
        console.error('❌ Unexpected error:', error);
        process.exit(1);
    });
