import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const currency = searchParams.get('currency') || 'USD';
        const rate = parseFloat(searchParams.get('rate') || '850'); // Default mock rate AOA/USD
        const branchId = searchParams.get('branchId');

        const where: any = {};
        if (branchId) where.branchId = branchId;

        const accounts = await prisma.chartOfAccount.findMany({
            where,
            include: {
                journalEntryLines: {
                    where: {
                        entry: { status: 'POSTED' }
                    }
                }
            }
        });

        const report = accounts.map(acc => {
            const debit = acc.journalEntryLines.reduce((sum, l) => sum + l.debit, 0);
            const credit = acc.journalEntryLines.reduce((sum, l) => sum + l.credit, 0);
            const balanceAOA = debit - credit;

            return {
                code: acc.code,
                name: acc.name,
                type: acc.type,
                baseCurrency: 'AOA',
                targetCurrency: currency,
                debitAOA: debit,
                creditAOA: credit,
                balanceAOA: balanceAOA,
                balanceTarget: balanceAOA / rate,
                exchangeRate: rate
            };
        }).filter(item => item.debitAOA !== 0 || item.creditAOA !== 0);

        return NextResponse.json({
            currency,
            exchangeRate: rate,
            date: new Date().toISOString(),
            items: report
        });

    } catch (error) {
        console.error('Forex Balance API Error:', error);
        return NextResponse.json({ error: 'Erro ao gerar balancete multi-moeda' }, { status: 500 });
    }
}
