import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Only ADMIN and MANAGER can cancel invoices
        if (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const invoiceId = parseInt(id);
        const body = await req.json();
        const { reason } = body;

        // Get the invoice
        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                items: true,
                transactions: true
            }
        });

        if (!invoice) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Check if already cancelled
        if (invoice.status === 'CANCELLED') {
            return NextResponse.json({ error: 'Invoice already cancelled' }, { status: 400 });
        }

        // ✅ CONFORME AGT: 
        // A fatura é mantida no banco de dados com status CANCELLED.
        // Revertemos o estoque, anulamos as transações de rendimento e criamos um log de auditoria.

        const result = await prisma.$transaction(async (tx) => {
            // 1. Marcar fatura como CANCELLED
            const updatedInvoice = await tx.invoice.update({
                where: { id: invoiceId },
                data: {
                    status: 'CANCELLED',
                    cancelledAt: new Date(),
                    cancelReason: reason || 'Não especificado',
                    notes: invoice.notes
                        ? `${invoice.notes}\n\n[CANCELADA em ${new Date().toLocaleString('pt-AO')}] Motivo: ${reason || 'Não especificado'}`
                        : `[CANCELADA em ${new Date().toLocaleString('pt-AO')}] Motivo: ${reason || 'Não especificado'}`
                }
            });

            // 2. Criar Transação de Estorno (Saída)
            const refundTransaction = await tx.transaction.create({
                data: {
                    type: 'EXPENSE',
                    category: 'ESTORNO_VENDA',
                    amount: invoice.total,
                    description: `Estorno de Fatura ${invoice.invoiceNo || `#${invoice.id}`}${reason ? ` - ${reason}` : ''}`,
                    date: new Date(),
                    userId: session.user.id,
                    invoiceId: invoice.id,
                    sessionId: invoice.sessionId,
                    paymentMethod: invoice.transactions[0]?.paymentMethod || 'CASH'
                }
            });

            // 3. Reverter estoque
            for (const item of invoice.items) {
                if (item.productId) {
                    await tx.product.update({
                        where: { id: item.productId },
                        data: {
                            stock: { increment: item.quantity }
                        }
                    });
                }
            }

            // 4. Atualizar saldo do cliente (se foi uma venda a crédito ou paga)
            if (invoice.clientId && invoice.status === 'PAID') {
                await tx.client.update({
                    where: { id: invoice.clientId },
                    data: {
                        creditBalance: { decrement: invoice.total }
                    }
                });
            }

            // 5. Recalcular sessão de caixa (se houver)
            if (invoice.sessionId) {
                const sessionTransactions = await tx.transaction.findMany({
                    where: {
                        sessionId: invoice.sessionId,
                        type: { in: ['INCOME', 'EXPENSE'] }
                    }
                });

                // Incluir a nova transação de reembolso no cálculo (ela já existe no array se buscarmos após o create?)
                // Melhor buscar TODAS as transações da sessão e recalcular.
                const allSessionTxs = await tx.transaction.findMany({
                    where: { sessionId: invoice.sessionId }
                });

                const calculatedTotal = allSessionTxs.reduce((sum, t) => {
                    if (t.type === 'INCOME') return sum + t.amount;
                    if (t.type === 'EXPENSE') return sum - t.amount;
                    return sum;
                }, 0);

                await tx.cashSession.update({
                    where: { id: invoice.sessionId },
                    data: { calculatedTotal }
                });
            }

            // 6. Audit log
            await tx.auditLog.create({
                data: {
                    userId: session.user.id,
                    action: 'CANCEL_INVOICE',
                    entity: 'Invoice',
                    entityId: invoiceId.toString(),
                    details: JSON.stringify({
                        invoiceNo: invoice.invoiceNo,
                        total: invoice.total,
                        reason: reason || 'Não especificado',
                        refundTransactionId: refundTransaction.id,
                        timestamp: new Date().toISOString()
                    })
                }
            });

            return { updatedInvoice, refundTransaction };
        });

        console.log(`✅ Fatura ${invoice.invoiceNo} cancelada com sucesso.`);

        return NextResponse.json({
            success: true,
            message: 'Fatura cancelada com sucesso',
            invoice: result.updatedInvoice,
            refundTransaction: result.refundTransaction
        });

    } catch (error) {
        console.error('Error cancelling invoice:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
