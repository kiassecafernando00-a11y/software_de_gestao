import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        const invoice = await prisma.invoice.findUnique({
            where: { id: parseInt(id) },
            include: {
                client: true,
                items: true,
                user: true,
                transactions: true
            }
        });

        if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

        // Fetch Company Config
        const companyConfig = await prisma.systemConfig.findFirst();

        const company = {
            name: companyConfig?.companyName || 'Minha Empresa',
            nif: companyConfig?.nif || '5001297724',
            address: companyConfig?.address || 'Luanda, Angola',
            phone: companyConfig?.phone || '+244 923 000 000',
            email: companyConfig?.email || 'geral@empresa.com',
            bankDetails: companyConfig?.bankDetails || 'IBAN: AO06 ...',
            logoUrl: companyConfig?.logoUrl || null,
            // @ts-ignore
            primaryColor: companyConfig?.primaryColor || '#2563eb',
            // @ts-ignore
            secondaryColor: companyConfig?.secondaryColor || '#f59e0b',
            // @ts-ignore
            currency: companyConfig?.currency || 'Kz',
            // @ts-ignore
            taxRate: companyConfig?.taxRate || 14
        };

        return NextResponse.json({ invoice, company });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error fetching invoice' }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        const { action } = await request.json(); // action: 'MARK_PAID' | 'CANCEL'
        const invoiceId = parseInt(id);

        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: { items: true }
        });

        if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

        if (action === 'MARK_PAID') {
            if (invoice.status === 'PAID') return NextResponse.json({ error: 'Invoice already paid' }, { status: 400 });

            // 1. Update Invoice
            const updatedInvoice = await prisma.invoice.update({
                where: { id: invoiceId },
                data: { status: 'PAID' }
            });

            // 2. Register INCOME Transaction
            await prisma.transaction.create({
                data: {
                    type: 'INCOME',
                    category: 'Vendas',
                    amount: invoice.total,
                    description: `Pagamento Fatura #${invoice.id} - ${invoice.type}`,
                    invoiceId: invoice.id,
                    status: 'COMPLETED',
                    origin: 'INVOICE',
                    paymentMethod: 'CASH', // Could be dynamic if passed in body
                    date: new Date()
                }
            });

            // 3. Log Activity
            await logAudit('UPDATE', 'INVOICE', `Fatura #${invoice.id} marcada como Paga`, invoice.id.toString(), 'SYSTEM'); // TODO: Get user from session

            return NextResponse.json(updatedInvoice);

        } else if (action === 'CANCEL') {
            if (invoice.status === 'CANCELLED') return NextResponse.json({ error: 'Invoice already cancelled' }, { status: 400 });

            // 1. Cancel the original Financial Transaction if it exists
            // Instead of creating an expense (reversal), we just mark the income as CANCELLED
            if (invoice.status === 'PAID') {
                const originalTransaction = await prisma.transaction.findFirst({
                    where: { invoiceId: invoice.id, type: 'INCOME' }
                });

                if (originalTransaction) {
                    await prisma.transaction.update({
                        where: { id: originalTransaction.id },
                        data: {
                            status: 'CANCELLED',
                            description: `[CANCELADO] ${originalTransaction.description}`
                        }
                    });
                }
            }

            // 2. Release Stock
            for (const item of invoice.items) {
                if (item.productId) {
                    await prisma.product.update({
                        where: { id: item.productId },
                        data: { stock: { increment: item.quantity } }
                    });
                }
            }

            // 3. Update Invoice Status
            const updatedInvoice = await prisma.invoice.update({
                where: { id: invoiceId },
                data: { status: 'CANCELLED' }
            });

            return NextResponse.json(updatedInvoice);
        } else if (action === 'CONVERT') {
            if (invoice.type !== 'PROFORMA') return NextResponse.json({ error: 'Somente proformas podem ser convertidas' }, { status: 400 });

            // 1. Update Stock (Now we deduct it)
            for (const item of invoice.items) {
                if (item.productId) {
                    await prisma.product.update({
                        where: { id: item.productId },
                        data: { stock: { decrement: item.quantity } }
                    });

                    await prisma.stockMovement.create({
                        data: {
                            productId: item.productId,
                            type: 'EXIT',
                            quantity: item.quantity,
                            reason: `Conversão Proforma #${invoice.id} para Fatura`
                        }
                    });
                }
            }

            // 2. Convert to INVOICE
            const updatedInvoice = await prisma.invoice.update({
                where: { id: invoiceId },
                data: {
                    type: 'INVOICE',
                    status: 'PENDING' // Usually pending until PAID
                }
            });

            await logAudit('UPDATE', 'INVOICE', `Proforma #${invoice.id} convertida em Fatura`, invoice.id.toString(), 'SYSTEM');

            return NextResponse.json(updatedInvoice);
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

    } catch (error) {
        console.error("Error updating invoice:", error);
        return NextResponse.json({ error: 'Error updating invoice' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    return NextResponse.json(
        { error: 'Invoices cannot be deleted manually due to tax compliance (AGT Immutability). Use CANCEL action instead.' },
        { status: 403 }
    );
}
