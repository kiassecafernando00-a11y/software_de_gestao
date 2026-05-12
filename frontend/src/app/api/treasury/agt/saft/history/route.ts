import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const history = await prisma.sAFTHistory.findMany({
            include: {
                user: {
                    select: { name: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 20
        });

        return NextResponse.json(history);
    } catch (error) {
        console.error('SAFT History Error:', error);
        return NextResponse.json({ error: 'Erro ao buscar histórico SAF-T' }, { status: 500 });
    }
}
