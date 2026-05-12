
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const invoiceId = parseInt(params.id);
        const { reason } = await request.json();

        if (!reason) return NextResponse.json({ error: 'Motivo é obrigatório' }, { status: 400 });

        const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
        if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

        if (invoice.status === 'CANCELLED') return NextResponse.json({ error: 'Fatura já está cancelada' }, { status: 400 });

        // Check if there is already a pending request
        const existingRequest = await prisma.invoiceCancellationRequest.findFirst({
            where: {
                invoiceId: invoiceId,
                status: 'PENDING'
            }
        });

        if (existingRequest) return NextResponse.json({ error: 'Já existe uma solicitação pendente para esta fatura' }, { status: 400 });

        const newRequest = await prisma.invoiceCancellationRequest.create({
            data: {
                invoiceId: invoiceId,
                requesterId: user.id,
                reason: reason,
                status: 'PENDING'
            }
        });

        return NextResponse.json(newRequest);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error creating request' }, { status: 500 });
    }
}
