import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');

        const where: any = {
            status: 'PAID'
        };
        if (branchId) where.branchId = branchId;

        // Get sales grouped by user
        const salesByUser = await prisma.invoice.groupBy({
            by: ['userId'],
            where,
            _sum: { total: true },
            _count: { id: true }
        });

        // Get user details for names
        const users = await prisma.user.findMany({
            where: { id: { in: salesByUser.map(s => s.userId).filter(Boolean) as string[] } },
            select: { id: true, name: true, role: true }
        });

        const bonuses = salesByUser.map(sale => {
            const user = users.find(u => u.id === sale.userId);
            const totalSold = sale._sum.total || 0;
            // Simplified logic: 2% commission for sellers, 1% for others
            const rate = user?.role === 'SELLER' ? 0.02 : 0.01;

            return {
                userId: sale.userId,
                userName: user?.name || 'Sistema',
                totalSold,
                invoiceCount: sale._count.id,
                commissionRate: rate * 100,
                bonusAmount: totalSold * rate
            };
        });

        return NextResponse.json(bonuses);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao calcular bonificações' }, { status: 500 });
    }
}
