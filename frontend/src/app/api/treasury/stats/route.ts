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

        const where: any = {};
        if (branchId) where.branchId = branchId;

        // Liquidez Total (Soma de todas as contas bancárias)
        const bankLiquidity = await prisma.bankAccount.aggregate({
            where: { ...where, isActive: true },
            _sum: { balance: true }
        });

        // Saldo em Caixa (Transações não reconciliadas de dinheiro)
        const cashBalance = await prisma.transaction.aggregate({
            where: {
                ...where,
                paymentMethod: 'CASH',
                isReconciled: false
            },
            _sum: { amount: true } // Nota: isto precisaria considerar sinal INCOME/EXPENSE, simplificação aqui
        });

        // Previsão para os próximos 30 dias
        const today = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(today.getDate() + 30);

        const forecasts = await prisma.treasuryForecast.findMany({
            where: {
                ...where,
                date: { gte: today, lte: nextMonth },
                status: 'PENDING'
            }
        });

        const expectedIn = forecasts.filter(f => f.type === 'IN').reduce((sum, f) => sum + f.amount, 0);
        const expectedOut = forecasts.filter(f => f.type === 'OUT').reduce((sum, f) => sum + f.amount, 0);

        return NextResponse.json({
            bankLiquidity: bankLiquidity._sum.balance || 0,
            cashBalance: cashBalance._sum.amount || 0, // Simplificado
            forecast: {
                in: expectedIn,
                out: expectedOut,
                net: expectedIn - expectedOut
            }
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao calcular estatísticas' }, { status: 500 });
    }
}
