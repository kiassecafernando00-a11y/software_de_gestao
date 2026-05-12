import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // ID here is Invoice ID (Int)
        const paramsResolved = await params;
        const invoiceId = parseInt(paramsResolved.id);
        const body = await request.json();

        const amount = parseFloat(body.amount);
        const method = body.paymentMethod || 'CASH';
        const date = body.date ? new Date(body.date) : new Date();

        // 1. Get Invoice
        const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
        if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

        // 2. Create Transaction
        const transaction = await prisma.transaction.create({
            data: {
                type: 'INCOME',
                category: 'Vendas', // Or specific logic
                amount: amount,
                description: `Pagamento Parcial Fatura #${invoice.invoiceNo}`,
                paymentMethod: method,
                date: date,
                invoiceId: invoiceId,
                status: 'COMPLETED', // Payment received
                origin: 'INVOICE_PAYMENT'
            }
        });

        // 3. Update Invoice Paid Amount
        const newPaidAmount = (invoice.paidAmount || 0) + amount;

        let newStatus = invoice.status;
        if (newPaidAmount >= invoice.total) { // Use tolerance for floats if needed
            newStatus = 'PAID';
        } else if (newPaidAmount > 0) {
            // We don't have PARTIAL status in schema enum yet? 
            // Schema says status String @default("DRAFT"). Enum is usually strictly typed in code. 
            // Let's assume String allows it or we stick to 'PENDING' but with paidAmount > 0.
            // Ideally we update status to 'PARTIAL' if flexible.
            newStatus = 'PARTIAL';
        }

        const updatedInvoice = await prisma.invoice.update({
            where: { id: invoiceId },
            data: {
                paidAmount: newPaidAmount,
                status: newStatus
            }
        });

        return NextResponse.json({ success: true, invoice: updatedInvoice, transaction });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Payment processing failed' }, { status: 500 });
    }
}
