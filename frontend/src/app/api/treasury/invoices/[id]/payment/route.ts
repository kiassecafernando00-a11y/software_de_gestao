import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// POST /api/treasury/invoices/[id]/payment
// Registar um pagamento parcial ou total numa fatura
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) return new NextResponse('Unauthorized', { status: 401 });

        const { id } = await params;
        const invoiceId = parseInt(id);
        if (isNaN(invoiceId)) return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });

        const body = await request.json();
        const { amount, paymentMethod = 'CASH', notes = '' } = body;

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'Valor de pagamento deve ser maior que zero.' }, { status: 400 });
        }

        const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
        if (!invoice) return NextResponse.json({ error: 'Fatura não encontrada.' }, { status: 404 });

        const pendingAmount = invoice.total - invoice.paidAmount;
        if (amount > pendingAmount + 0.01) {
            return NextResponse.json({ error: `Valor excede o saldo pendente (${pendingAmount.toFixed(2)} AOA).` }, { status: 400 });
        }

        const newPaidAmount = invoice.paidAmount + amount;
        const isFullyPaid = newPaidAmount >= invoice.total - 0.01;

        // Atualizar a fatura
        const updated = await prisma.invoice.update({
            where: { id: invoiceId },
            data: {
                paidAmount: newPaidAmount,
                status: isFullyPaid ? 'PAID' : invoice.status,
            }
        });

        // Registar o movimento no livro de caixa (CashTransaction) se existir
        try {
            const session = await prisma.cashSession.findFirst({
                where: { status: 'OPEN' },
                orderBy: { startTime: 'desc' }
            });

            if (session) {
                await (prisma as any).cashTransaction.create({
                    data: {
                        sessionId: session.id,
                        type: 'PAYMENT',
                        amount: amount,
                        paymentMethod,
                        description: `Pagamento fatura ${invoice.invoiceNo || `#${invoiceId}`}${notes ? ` - ${notes}` : ''}`,
                        invoiceId: invoiceId
                    }
                });
            }
        } catch (e) {
            // cashTransaction pode não existir no schema, ignorar silenciosamente
            console.warn('Não foi possível criar CashTransaction:', e);
        }

        return NextResponse.json({
            success: true,
            message: isFullyPaid ? 'Fatura totalmente paga!' : `Pagamento parcial de ${amount.toFixed(2)} AOA registado.`,
            paidAmount: newPaidAmount,
            status: updated.status
        });

    } catch (error: any) {
        console.error('Erro ao registar pagamento:', error);
        return NextResponse.json({ error: error.message || 'Erro interno.' }, { status: 500 });
    }
}
