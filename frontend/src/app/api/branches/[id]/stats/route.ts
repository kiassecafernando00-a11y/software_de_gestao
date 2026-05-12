import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        // Fetch basic stats for the branch
        const [totalInvoices, totalRevenue, totalExpenses, activeUsers] = await Promise.all([
            prisma.invoice.count({ where: { branchId: id, status: 'PAID' } }),
            prisma.invoice.aggregate({
                where: { branchId: id, status: 'PAID' },
                _sum: { total: true }
            }),
            prisma.expense.aggregate({
                where: { branchId: id, status: 'PAID' },
                _sum: { amount: true }
            }),
            prisma.user.count({ where: { branchId: id, status: 'APPROVED' } })
        ]);

        // Monthly revenue for the last 6 months
        const last6Months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            return { month: d.getMonth() + 1, year: d.getFullYear() };
        }).reverse();

        const monthlyRevenue = await Promise.all(last6Months.map(async ({ month, year }) => {
            const start = new Date(year, month - 1, 1);
            const end = new Date(year, month, 0);
            const sum = await prisma.invoice.aggregate({
                where: { branchId: id, status: 'PAID', date: { gte: start, lte: end } },
                _sum: { total: true }
            });
            return {
                label: `${month}/${year}`,
                value: sum._sum.total || 0
            };
        }));

        const revenueTotal = totalRevenue?._sum?.total || 0;
        const expensesTotal = totalExpenses?._sum?.amount || 0;

        return NextResponse.json({
            summary: {
                invoices: totalInvoices,
                revenue: revenueTotal,
                expenses: expensesTotal,
                users: activeUsers,
                profit: revenueTotal - expensesTotal
            },
            monthlyRevenue: monthlyRevenue.map(m => ({
                label: m.label,
                value: m.value || 0
            }))
        });
    } catch (error) {
        console.error('Error fetching branch stats:', error);
        return NextResponse.json({ error: 'Erro ao buscar estatísticas da filial' }, { status: 500 });
    }
}
