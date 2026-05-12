import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { startOfMonth, endOfMonth, eachDayOfInterval, format } from 'date-fns';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');

        const now = new Date();
        const start = startOfMonth(now);
        const end = endOfMonth(now);

        const where: any = {
            date: { gte: start, lte: end }
        };
        if (branchId) where.branchId = branchId;

        // 1. Daily Billing
        const invoices = await prisma.invoice.findMany({
            where,
            select: { date: true, total: true, status: true }
        });

        const dailyData = eachDayOfInterval({ start, end }).map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const dayTotal = invoices
                .filter(inv => format(new Date(inv.date), 'yyyy-MM-dd') === dayStr && inv.status !== 'CANCELLED')
                .reduce((sum, inv) => sum + inv.total, 0);

            return {
                date: dayStr,
                total: dayTotal
            };
        });

        // 2. Status Counts
        const statusCounts = {
            PAID: invoices.filter(i => i.status === 'PAID').length,
            DRAFT: invoices.filter(i => i.status === 'DRAFT').length,
            CANCELLED: invoices.filter(i => i.status === 'CANCELLED').length
        };

        return NextResponse.json({
            dailyBilling: dailyData,
            statusCounts
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao processar estatísticas AGT' }, { status: 500 });
    }
}
