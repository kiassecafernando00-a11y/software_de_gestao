import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const branchId = searchParams.get('branchId');
        const startDate = searchParams.get('startDate'); // For historical opening balance
        const endDate = searchParams.get('endDate');

        const where: any = {};
        if (branchId) where.branchId = branchId;

        const accounts = await prisma.chartOfAccount.findMany({
            where,
            include: {
                journalEntryLines: {
                    where: {
                        entry: {
                            status: 'POSTED',
                            ...(startDate && endDate ? {
                                date: {
                                    gte: new Date(startDate),
                                    lte: new Date(endDate)
                                }
                            } : {})
                        }
                    }
                }
            }
        });

        const report = accounts.map(acc => {
            // In a real system, opening balance would come from previous period's closing
            // Here we calculate it based on filtered transactions for simplicity
            const debit = acc.journalEntryLines.reduce((sum, l) => sum + l.debit, 0);
            const credit = acc.journalEntryLines.reduce((sum, l) => sum + l.credit, 0);

            return {
                code: acc.code,
                name: acc.name,
                type: acc.type,
                openingBalance: 0, // Placeholder
                debit: debit,
                credit: credit,
                closingBalance: debit - credit
            };
        }).filter(item => item.debit !== 0 || item.credit !== 0);

        return NextResponse.json({
            date: new Date().toISOString(),
            items: report
        });

    } catch (error) {
        console.error('Trial Balance API Error:', error);
        return NextResponse.json({ error: 'Erro ao gerar balancete geral' }, { status: 500 });
    }
}
