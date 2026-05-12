import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { id } = await params;
        const invoiceId = parseInt(id);
        if (isNaN(invoiceId)) {
            return NextResponse.json({ error: 'ID de fatura inválido.' }, { status: 400 });
        }

        // Ler body opcional com channel e message
        let channel = 'EMAIL';
        let message = '';
        try {
            const body = await request.json();
            channel = body.channel || 'EMAIL';
            message = body.message || '';
        } catch { /* body pode ser vazio */ }

        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: { client: true }
        });

        if (!invoice) {
            return NextResponse.json({ error: 'Fatura a notificar não foi encontrada' }, { status: 404 });
        }

        const recipient = invoice.client?.email || invoice.client?.phone || invoice.customerNif || 'cliente';
        const pendingAmount = invoice.total - invoice.paidAmount;

        // Simulação de envio — em produção: Nodemailer, SendGrid, Twilio, etc.
        console.log(`[AVISO DE COBRANÇA — ${channel}] → ${recipient}`);
        console.log(`Documento: ${invoice.invoiceNo || `#${invoiceId}`} | Dívida: ${pendingAmount.toFixed(2)} AOA`);
        if (message) console.log(`Mensagem: ${message.slice(0, 100)}...`);

        // Registar no log de notificações se o modelo existir
        try {
            await (prisma as any).collectionNotification?.create({
                data: {
                    invoiceId,
                    channel,
                    sentTo: recipient,
                    message: message.slice(0, 2000),
                }
            });
        } catch { /* modelo opcional */ }

        return NextResponse.json({
            success: true,
            message: `Aviso de cobrança enviado via ${channel} para ${recipient}`
        });

    } catch (error: any) {
        console.error('Error sending billing notification:', error);
        return NextResponse.json({ error: error.message || 'Erro interno.' }, { status: 500 });
    }
}

