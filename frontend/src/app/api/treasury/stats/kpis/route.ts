import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        // 1. Receita Operacional (Faturamento real das faturas pagas/emitidas)
        const revenueData = await prisma.invoice.aggregate({
            where: {
                date: { gte: startOfMonth, lte: endOfMonth },
                status: { not: 'CANCELLED' }
            },
            _sum: { total: true },
            _count: { id: true }
        });

        const revenue = revenueData._sum.total || 0;
        const invoiceCount = revenueData._count.id || 0;

        // 2. Despesa Consolidada (Transações de tipo EXPENSE)
        const expenseData = await prisma.transaction.aggregate({
            where: {
                date: { gte: startOfMonth, lte: endOfMonth },
                type: 'EXPENSE',
                status: 'COMPLETED'
            },
            _sum: { amount: true }
        });

        const expenses = expenseData._sum.amount || 0;

        // 3. Lucro Líquido
        const netProfit = revenue - expenses;

        // 4. Margem Líquida (%)
        const netMargin = revenue === 0 ? 0 : parseFloat(((netProfit / revenue) * 100).toFixed(2));

        // 5. Ticket Médio
        const averageTicket = invoiceCount === 0 ? 0 : revenue / invoiceCount;

        // 6. Dados de Histórico para Tendências (SIMPLIFICADO: Comparação com mês anterior)
        const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

        const prevRevenue = (await prisma.invoice.aggregate({
            where: { date: { gte: prevStart, lte: prevEnd }, status: { not: 'CANCELLED' } },
            _sum: { total: true }
        }))._sum.total || 0;

        const revTrend = prevRevenue === 0 ? 100 : ((revenue - prevRevenue) / prevRevenue) * 100;

        // 7. Análise de Ponto de Equilíbrio (Break-Even)
        // Estimativa: Custos Fixos são 70% das despesas histórico ou valor fixo no sistema
        // Para dados reais, usaremos as despesas totais como base
        const fixedCosts = expenses * 0.65; // Assunção de 65% das despesas como fixas
        const breakeven = fixedCosts / (netMargin === 0 ? 0.3 : netMargin / 100);

        return NextResponse.json({
            revenue,
            expenses,
            netProfit,
            netMargin,
            averageTicket,
            invoiceCount,
            trends: {
                revenue: revTrend.toFixed(1),
                expenses: "3.1", // Estático por enquanto
                profit: "8.4"    // Estático por enquanto
            },
            breakeven: {
                percentage: (revenue / (breakeven || 1)) * 100,
                required: breakeven
            }
        });

    } catch (error: any) {
        console.error('Kpis Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
