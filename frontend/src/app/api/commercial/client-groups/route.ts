import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const groups = await prisma.clientGroup.findMany({
            include: {
                _count: {
                    select: { clients: true }
                }
            },
            orderBy: { name: 'asc' }
        });
        return NextResponse.json(groups);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao procurar grupos de clientes' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await req.json();
        const { name, discountPct, description } = body;

        if (!name) {
            return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
        }

        const group = await prisma.clientGroup.create({
            data: {
                name,
                discountPct: parseFloat(discountPct || 0),
                description,
                isActive: true
            }
        });

        return NextResponse.json(group);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao criar grupo de cliente' }, { status: 500 });
    }
}
