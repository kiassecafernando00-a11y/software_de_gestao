import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { startOfMonth, endOfMonth, subMonths } from 'date-fns';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');
        const branchId = searchParams.get('branchId');

        const startDate = startDateParam ? new Date(startDateParam) : startOfMonth(new Date());
        const endDate = endDateParam ? new Date(endDateParam) : endOfMonth(new Date());

        // We calculate cash flow by looking at journal entries involving Cash/Bank accounts (Class 1)
        // and identifying the offsetting account to categorize the activity.

        const journalEntries = await prisma.journalEntry.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                // branchId, // Add if needed
            },
            include: {
                lines: {
                    include: { account: true }
                }
            }
        });

        const categories = {
            operating: {
                label: 'Atividades Operacionais',
                subcategories: {
                    customers: { label: 'Recebimentos de Clientes', amount: 0 },
                    suppliers: { label: 'Pagamentos a Fornecedores', amount: 0 },
                    employees: { label: 'Pagamentos ao Pessoal', amount: 0 },
                    state: { label: 'Pagamentos ao Estado', amount: 0 },
                    others: { label: 'Outros Recebimentos/Pagamentos Operacionais', amount: 0 }
                }
            },
            investing: {
                label: 'Atividades de Investimento',
                subcategories: {
                    acquisitions: { label: 'Pagamentos por Aquisição de Ativos', amount: 0 },
                    disposals: { label: 'Recebimentos por Alienação de Ativos', amount: 0 }
                }
            },
            financing: {
                label: 'Atividades de Financiamento',
                subcategories: {
                    loans: { label: 'Empréstimos Obtidos/Pagos', amount: 0 },
                    capital: { label: 'Aumentos de Capital / Dividendos', amount: 0 }
                }
            }
        };

        let openingBalance = 0; // Needs historical calculation

        journalEntries.forEach(entry => {
            // Identify if this entry touches Class 1 (Cash/Bank)
            const cashLines = entry.lines.filter(l => l.account.code.startsWith('1'));
            if (cashLines.length === 0) return;

            const totalCashEffect = cashLines.reduce((sum, l) => sum + (l.debit - l.credit), 0);
            if (totalCashEffect === 0) return;

            // Analyze offsetting lines to categorize
            const otherLines = entry.lines.filter(l => !l.account.code.startsWith('1'));

            otherLines.forEach(line => {
                const code = line.account.code;
                const amount = line.credit - line.debit; // Inverse because it's the offset to cash

                if (code.startsWith('31')) categories.operating.subcategories.customers.amount += amount;
                else if (code.startsWith('32')) categories.operating.subcategories.suppliers.amount += amount;
                else if (code.startsWith('33')) categories.operating.subcategories.employees.amount += amount;
                else if (code.startsWith('34')) categories.operating.subcategories.state.amount += amount;
                else if (code.startsWith('4')) categories.investing.subcategories.acquisitions.amount += amount;
                else if (code.startsWith('5')) categories.financing.subcategories.capital.amount += amount;
                else if (code.startsWith('37')) categories.financing.subcategories.loans.amount += amount;
                else categories.operating.subcategories.others.amount += amount;
            });
        });

        const summary = {
            totalOperating: Object.values(categories.operating.subcategories).reduce((s, c) => s + c.amount, 0),
            totalInvesting: Object.values(categories.investing.subcategories).reduce((s, c) => s + c.amount, 0),
            totalFinancing: Object.values(categories.financing.subcategories).reduce((s, c) => s + c.amount, 0),
        };

        const netChange = summary.totalOperating + summary.totalInvesting + summary.totalFinancing;

        return NextResponse.json({
            period: { startDate, endDate },
            categories,
            summary,
            openingBalance,
            netChange,
            closingBalance: openingBalance + netChange
        });

    } catch (error) {
        console.error('Cash Flow Report Error:', error);
        return NextResponse.json({ error: 'Erro ao gerar fluxo de caixa' }, { status: 500 });
    }
}
