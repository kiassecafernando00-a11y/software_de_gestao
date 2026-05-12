
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const pCount = await prisma.product.count();
        const sCount = await prisma.supplier.count();
        const purCount = await prisma.purchase.count();
        console.log(`Products: ${pCount}`);
        console.log(`Suppliers: ${sCount}`);
        console.log(`Purchases: ${purCount}`);

        // List last purchase if any
        if (purCount > 0) {
            const last = await prisma.purchase.findFirst({
                orderBy: { createdAt: 'desc' },
                include: { items: true }
            });
            console.log('Last Purchase:', JSON.stringify(last, null, 2));
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
