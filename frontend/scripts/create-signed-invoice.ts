
import { prisma } from '../src/lib/prisma';
import { signInvoice } from '../src/lib/agt/signature';

async function create() {
    try {
        console.log("Creating signed invoice...");
        const invoiceNo = `FT 2025/TEST-${Date.now()}`;

        // 1. Sign
        const { hash, plainText } = signInvoice({
            invoiceDate: new Date(),
            systemEntryDate: new Date(),
            invoiceNo: invoiceNo,
            grossTotal: 100.00,
            previousHash: ''
        });

        console.log("Generated Signature Length:", hash.length);

        // 2. Insert (Generic/Dummy client 999 or find first)
        const client = await prisma.client.findFirst();
        const user = await prisma.user.findFirst();
        const session = await prisma.cashSession.findFirst(); // Just to satisfy FK if needed

        if (!client || !user) {
            console.log("Need client/user to insert invoice.");
            return;
        }

        const inv = await prisma.invoice.create({
            data: {
                invoiceNo,
                type: 'INVOICE',
                status: 'PAID',
                date: new Date(),
                total: 100.00,
                hash,
                hashControl: '1',
                systemEntryDate: new Date(),
                isSigned: true,
                clientId: client.id,
                userId: user.id,
                sessionId: session?.id || 'manual-test', // might fail if session FK is strict, but schema allows?
                customerName: 'Test Client',
                // Minimal required fields...
                items: {
                    create: [{
                        description: 'Test Item RSA',
                        quantity: 1,
                        unitPrice: 100.00,
                        total: 100.00
                    }]
                }
            }
        });

        console.log("✅ Created Invoice:", inv.id);
        console.log("Hash in DB:", inv.hash);

    } catch (e) {
        console.error(e);
    }
}

create();
