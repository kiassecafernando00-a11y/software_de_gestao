import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await request.json();
        const { name, days, description, isActive } = body;

        const term = await prisma.paymentTerm.update({
            where: { id: id },
            data: {
                name,
                days: days !== undefined ? parseInt(days) : undefined,
                description,
                isActive
            }
        });

        return NextResponse.json(term);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar condição de pagamento' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        await prisma.paymentTerm.delete({
            where: { id: id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao eliminar condição de pagamento. Verifique se existem clientes associados.' }, { status: 500 });
    }
}
