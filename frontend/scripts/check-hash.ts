
import { prisma } from '../src/lib/prisma';

async function check() {
    const inv = await prisma.invoice.findFirst({
        orderBy: { id: 'desc' }
    });

    if (!inv) {
        console.log("No invoices found.");
        return;
    }

    console.log("Invoice No:", inv.invoiceNo);
    console.log("Hash:", inv.hash);
    console.log("Hash Length:", inv.hash?.length);

    if (inv.hash && inv.hash.length > 100) {
        console.log("✅ Hash looks like a valid RSA signature (Base64)");
    } else {
        console.log("⚠️ Hash looks short (SHA1 hex?):", inv.hash);
    }
}

check();
