
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Cleaning up invalid invoices...");

    // ID 42 and 38 from the previous debug output
    const deleted = await prisma.invoice.deleteMany({
        where: {
            id: {
                in: [42, 38]
            }
        }
    });

    console.log(`Deleted ${deleted.count} invalid invoices.`);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
