const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Checking TPA/TRANSFER transactions for January 2026...\n');

        const tpaTransactions = await prisma.transaction.findMany({
            where: {
                date: {
                    gte: new Date('2026-01-01'),
                    lte: new Date('2026-01-31')
                },
                type: 'INCOME',
                paymentMethod: {
                    in: ['TPA', 'TRANSFER', 'TRANSFERENCIA']
                }
            },
            select: {
                id: true,
                amount: true,
                paymentMethod: true,
                description: true,
                date: true
            }
        });

        console.log('TPA/TRANSFER Transactions:');
        console.table(tpaTransactions);

        const totalTPA = tpaTransactions.reduce((sum, t) => sum + t.amount, 0);
        console.log('\nTotal TPA/Transfer:', totalTPA, 'Kz');

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
