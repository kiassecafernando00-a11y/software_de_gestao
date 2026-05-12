import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        // Faturação Hoje
        const dailyRevenue = await prisma.invoice.aggregate({
            where: {
                createdAt: {
                    gte: today,
                    lt: tomorrow
                },
                status: 'PAID'
            },
            _sum: {
                total: true
            }
        });

        // Documentos Emitidos Hoje
        const documentCount = await prisma.invoice.count({
            where: {
                createdAt: {
                    gte: today,
                    lt: tomorrow
                }
            }
        });

        return NextResponse.json({
            todayInvoiced: dailyRevenue._sum.total || 0,
            todayDocuments: documentCount || 0
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao buscar estatísticas de venda' }, { status: 500 });
    }
}
