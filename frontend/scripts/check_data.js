
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Connecting to DB...');
        const users = await prisma.user.findMany({ select: { id: true, name: true, role: true, status: true } });
        console.log('--- USERS ---');
        console.table(users);

        const invoices = await prisma.invoice.findMany({
            take: 10,
            select: { id: true, invoiceNo: true, userId: true, total: true }
        });
        console.log('\n--- INVOICES (Sample) ---');
        console.table(invoices);

        const invoicesNullUser = await prisma.invoice.count({ where: { userId: null } });
        console.log('\nInvoices with NULL userId:', invoicesNullUser);

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
