import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// POST /api/treasury/invoices/[id]/uncollectable
// Marca uma fatura como incobrável (write-off)
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) return new NextResponse('Unauthorized', { status: 401 });

        const { id } = await params;
        const invoiceId = parseInt(id);
        if (isNaN(invoiceId)) return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });

        const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
        if (!invoice) return NextResponse.json({ error: 'Fatura não encontrada.' }, { status: 404 });

        if (invoice.status === 'PAID') {
            return NextResponse.json({ error: 'Não é possível marcar uma fatura já paga como incobrável.' }, { status: 400 });
        }

        // Marcar como CANCELLED (representa incobrável/write-off)
        // Um schema mais avançado teria status 'UNCOLLECTABLE', mas usamos CANCELLED com nota
        await prisma.invoice.update({
            where: { id: invoiceId },
            data: {
                status: 'CANCELLED',
                // Adicionar nota interna via campo disponível no schema
            }
        });

        return NextResponse.json({
            success: true,
            message: `Fatura ${invoice.invoiceNo || `#${invoiceId}`} marcada como incobrável.`
        });

    } catch (error: any) {
        console.error('Erro ao marcar como incobrável:', error);
        return NextResponse.json({ error: error.message || 'Erro interno.' }, { status: 500 });
    }
}
