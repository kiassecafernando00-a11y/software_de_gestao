
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const currentYear = new Date().getFullYear();
    const seriesCode = 'FT'; // Assuming FT for now, could be others

    console.log(`Checking invoices for ${seriesCode} ${currentYear}...`);

    // Fetch all invoice numbers for the year
    const invoices = await prisma.invoice.findMany({
        where: {
            invoiceNo: {
                startsWith: `${seriesCode} ${currentYear}`
            }
        },
        select: {
            id: true,
            invoiceNo: true,
            createdAt: true
        },
        orderBy: {
            id: 'desc'
        }
    });

    console.log(`Found ${invoices.length} invoices.`);
    invoices.forEach(inv => {
        console.log(`ID: ${inv.id} | No: ${inv.invoiceNo} | Created: ${inv.createdAt}`);
    });

    // Calculate Max Sequence manually
    let maxSeq = 0;
    invoices.forEach(inv => {
        if (inv.invoiceNo) {
            const parts = inv.invoiceNo.split('/');
            if (parts.length === 2) {
                const seq = parseInt(parts[1]);
                if (!isNaN(seq) && seq > maxSeq) {
                    maxSeq = seq;
                }
            }
        }
    });

    console.log(`calculated MAX SEQUENCE: ${maxSeq}`);
    console.log(`Next should be: ${maxSeq + 1}`);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
