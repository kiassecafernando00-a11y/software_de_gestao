import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');

        const startDate = startDateParam ? new Date(startDateParam) : startOfMonth(new Date());
        const endDate = endDateParam ? new Date(endDateParam) : endOfMonth(new Date());

        const where: any = {
            date: { gte: startDate, lte: endDate },
            status: 'COMPLETED'
        };
        if (branchId) where.branchId = branchId;

        // Fetch transactions grouped by ChartOfAccount
        const transactions = await prisma.transaction.findMany({
            where,
            include: {
                chartOfAccount: true
            }
        });

        // Initialize DRE structure
        const dre = {
            revenue: { total: 0, accounts: {} as any },
            costs: { total: 0, accounts: {} as any }, // Cost of goods sold
            expenses: { total: 0, accounts: {} as any }, // Operational expenses
            grossProfit: 0,
            ebitda: 0,
            netProfit: 0,
            period: { start: startDate, end: endDate }
        };

        transactions.forEach(t => {
            const accType = t.chartOfAccount?.type || (t.type === 'INCOME' ? 'REVENUE' : 'EXPENSE');
            const accName = t.chartOfAccount?.name || t.category || 'Outros';

            if (accType === 'REVENUE') {
                dre.revenue.total += t.amount;
                dre.revenue.accounts[accName] = (dre.revenue.accounts[accName] || 0) + t.amount;
            } else if (accType === 'EXPENSE') {
                // Check if it's a direct cost (CMV) - usually code starting with 7.1 in PGCA
                const isDirectCost = t.chartOfAccount?.code?.startsWith('7.1');

                if (isDirectCost) {
                    dre.costs.total += t.amount;
                    dre.costs.accounts[accName] = (dre.costs.accounts[accName] || 0) + t.amount;
                } else {
                    dre.expenses.total += t.amount;
                    dre.expenses.accounts[accName] = (dre.expenses.accounts[accName] || 0) + t.amount;
                }
            }
        });

        dre.grossProfit = dre.revenue.total - dre.costs.total;
        dre.ebitda = dre.grossProfit - dre.expenses.total;
        dre.netProfit = dre.ebitda; // Simplified, not accounting for Interest/Taxes specific logic yet

        return NextResponse.json(dre);
    } catch (error) {
        console.error('DRE API Error:', error);
        return NextResponse.json({ error: 'Erro ao gerar DRE' }, { status: 500 });
    }
}
