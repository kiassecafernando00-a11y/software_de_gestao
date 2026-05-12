import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const centers = await prisma.costCenter.findMany({
            orderBy: { code: 'asc' }
        });
        return NextResponse.json(centers);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar centros de custo' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { code, name, description, branchId } = await request.json();

        if (!code || !name) {
            return NextResponse.json({ error: 'Código e designação são obrigatórios' }, { status: 400 });
        }

        const center = await prisma.costCenter.create({
            data: {
                code,
                name,
                description,
                branchId: branchId || (session as any)?.user?.branchId,
            }
        });

        await prisma.auditLog.create({
            data: {
                userId: (session as any)?.user?.id,
                action: 'CREATE',
                entity: 'COST_CENTER',
                entityId: center.id,
                details: `Centro de Custo: ${code} - ${name} criado.`
            }
        });

        return NextResponse.json(center, { status: 201 });
    } catch (error: any) {
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Código de centro de custo já existe.' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Erro ao criar centro de custo' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });

        await prisma.costCenter.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao eliminar centro de custo' }, { status: 500 });
    }
}
