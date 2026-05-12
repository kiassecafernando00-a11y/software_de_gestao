import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const now = new Date();
        const firstDayMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Contagem de movimentos de stock este mês
        const stockOpCount = await prisma.stockMovement.count({
            where: {
                createdAt: {
                    gte: firstDayMonth
                }
            }
        });

        return NextResponse.json({
            monthlyOperations: stockOpCount || 0
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao buscar estatísticas de estoque' }, { status: 500 });
    }
}
