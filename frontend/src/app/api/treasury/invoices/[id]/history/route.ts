import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET /api/treasury/invoices/[id]/history
// Retorna o histórico de pagamentos e avisos de cobrança de uma fatura
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) return new NextResponse('Unauthorized', { status: 401 });

        const { id } = await params;
        const invoiceId = parseInt(id);
        if (isNaN(invoiceId)) return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });

        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: { client: { select: { name: true } } }
        });
        if (!invoice) return NextResponse.json({ error: 'Fatura não encontrada.' }, { status: 404 });

        const history: any[] = [];

        // 1. Notificações enviadas (CollectionNotification se existir)
        try {
            const notifications = await (prisma as any).collectionNotification?.findMany({
                where: { invoiceId },
                orderBy: { createdAt: 'desc' }
            }) ?? [];

            notifications.forEach((n: any) => {
                history.push({
                    type: 'Aviso de Cobrança',
                    notes: `Canal: ${n.channel || 'Email'} | Enviado para: ${n.sentTo || invoice.client?.name || 'Cliente'}`,
                    date: n.createdAt,
                    amount: null
                });
            });
        } catch { /* modelo pode não existir */ }

        // 2. Transações de caixa relacionadas à fatura
        try {
            const transactions = await (prisma as any).cashTransaction?.findMany({
                where: { invoiceId },
                orderBy: { createdAt: 'desc' }
            }) ?? [];

            transactions.forEach((t: any) => {
                history.push({
                    type: t.type === 'PAYMENT' ? 'Pagamento Recebido' : t.type,
                    notes: `Método: ${t.paymentMethod || 'N/A'}${t.description ? ` | ${t.description}` : ''}`,
                    date: t.createdAt,
                    amount: t.amount
                });
            });
        } catch { /* modelo pode não existir */ }

        // 3. Emissão original da fatura
        history.push({
            type: 'Documento Emitido',
            notes: `Fatura ${invoice.invoiceNo || `#${invoiceId}`} criada`,
            date: invoice.createdAt,
            amount: null
        });

        // Ordenar por data decrescente
        history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return NextResponse.json(history);

    } catch (error: any) {
        console.error('Erro ao carregar histórico:', error);
        return NextResponse.json({ error: error.message || 'Erro interno.' }, { status: 500 });
    }
}
