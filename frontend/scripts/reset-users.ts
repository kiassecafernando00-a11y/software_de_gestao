
import { prisma } from '../src/lib/prisma';

async function main() {
    console.log('--- RESETTING USERS FOR TEST ---');
    try {
        await prisma.invoiceCancellationRequest.deleteMany({});
        await prisma.transaction.deleteMany({});
        await prisma.auditLog.deleteMany({});
        await prisma.cashSession.deleteMany({});
        await prisma.notification.deleteMany({});
        await prisma.expenseRequest.deleteMany({});
        await prisma.invoice.deleteMany({});

        // Finally delete users
        const { count } = await prisma.user.deleteMany({});
        console.log(`Deleted ${count} users.`);
        console.log('System is now uninitialized.');
    } catch (e) {
        console.error('Error resetting users:', e);
    }
}

main();
