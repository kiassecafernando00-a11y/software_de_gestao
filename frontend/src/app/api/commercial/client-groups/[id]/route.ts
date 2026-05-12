import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await req.json();
        const { name, discountPct, description, isActive } = body;

        const group = await prisma.clientGroup.update({
            where: { id: id },
            data: {
                name,
                discountPct: discountPct !== undefined ? parseFloat(discountPct) : undefined,
                description,
                isActive
            }
        });

        return NextResponse.json(group);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar grupo de cliente' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        await prisma.clientGroup.delete({
            where: { id: id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao eliminar grupo de cliente. Verifique se existem clientes associados.' }, { status: 500 });
    }
}
