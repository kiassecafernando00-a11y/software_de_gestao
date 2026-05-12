import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);



        // RBAC Check: Only ADMIN and MANAGER can view full reports
        if (!session || (session.user as any).role === 'CASHIER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');
        const clientId = searchParams.get('clientId');
        const category = searchParams.get('category');
        // Period: 'daily', 'monthly', 'yearly' - useful for grouping
        const period = searchParams.get('period') || 'monthly';

        const now = new Date();
        // Default to start of current year if not specified
        const startDate = startDateParam ? new Date(startDateParam) : new Date(now.getFullYear(), 0, 1);
        const endDate = endDateParam ? new Date(endDateParam) : new Date();
        endDate.setHours(23, 59, 59, 999); // End of the day

        const whereClause: any = {
            date: {
                gte: startDate,
                lte: endDate
            },
            status: 'COMPLETED'
        };

        if (category && category !== 'all') {
            whereClause.category = category;
        }

        // If filtering by client, we need to look up invoices for that client
        // This is tricky because transactions are loosely coupled. 
        // We will filter transactions that have an invoiceId which belongs to the client.
        if (clientId && clientId !== 'all') {
            whereClause.invoice = {
                clientId: clientId
            };
        }

        // 1. Fetch all completed transactions for historical balance calculation
        const allTransactions = await prisma.transaction.findMany({
            where: { status: 'COMPLETED' },
            orderBy: { date: 'asc' }
        });

        // Bank methods for segregation
        const bankMethods = ['TRANSFER', 'CARD', 'TPA', 'DEPOSITO', 'DEPÓSITO', 'MULTICAIXA', 'MULTCAIXA', 'ONLINE', 'QR', 'STRIPE', 'PAYPAL'];

        // 2. Calculate Totals and Grouping
        let totalIncome = 0;
        let totalExpense = 0;
        let periodBankIncome = 0;
        let periodCashIncome = 0;
        let globalCashIncome = 0;
        let globalCashExpense = 0;

        // 3. Prepare Aggregations
        const categoryMap: Record<string, { income: number; expense: number }> = {};
        const timeSeriesMap: Record<string, { date: string; income: number; expense: number; profit: number; cash: number; bank: number }> = {};

        allTransactions.forEach(t => {
            const amount = t.amount;
            const isIncome = t.type === 'INCOME';
            const isBank = t.paymentMethod && bankMethods.includes(t.paymentMethod.toUpperCase());
            const tDate = new Date(t.date);

            // Calculation for GLOBAL HISTORICAL CASH BALANCE
            // Rule: All expenses come from physical cash, only income can be bank.
            if (isIncome) {
                if (!isBank) globalCashIncome += amount;
            } else {
                globalCashExpense += amount; // All expenses deduct from cash
            }

            // Calculation for PERIOD FILTERED DATA
            const isInPeriod = tDate >= startDate && tDate <= endDate;
            if (isInPeriod) {
                // Totals
                if (isIncome) {
                    totalIncome += amount;
                    if (isBank) periodBankIncome += amount;
                    else periodCashIncome += amount;
                } else {
                    totalExpense += amount;
                    // Period cash expense is all expenses in period
                    periodCashIncome -= 0; // Just for logic clarity
                }

                // Category Grouping
                if (!categoryMap[t.category]) {
                    categoryMap[t.category] = { income: 0, expense: 0 };
                }
                if (isIncome) categoryMap[t.category].income += amount;
                else categoryMap[t.category].expense += amount;

                // Time Series Grouping
                let dateKey = '';
                if (period === 'daily') {
                    dateKey = tDate.toISOString().split('T')[0];
                } else if (period === 'weekly') {
                    const oneJan = new Date(tDate.getFullYear(), 0, 1);
                    const numberOfDays = Math.floor((tDate.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
                    const week = Math.ceil((tDate.getDay() + 1 + numberOfDays) / 7);
                    dateKey = `${tDate.getFullYear()}-W${String(week).padStart(2, '0')}`;
                } else if (period === 'monthly') {
                    dateKey = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
                } else {
                    dateKey = `${tDate.getFullYear()}`;
                }

                if (!timeSeriesMap[dateKey]) {
                    timeSeriesMap[dateKey] = { date: dateKey, income: 0, expense: 0, profit: 0, cash: 0, bank: 0 };
                }

                if (isIncome) {
                    timeSeriesMap[dateKey].income += amount;
                    if (isBank) timeSeriesMap[dateKey].bank += amount;
                    else timeSeriesMap[dateKey].cash += amount;
                }
                else timeSeriesMap[dateKey].expense += amount;

                timeSeriesMap[dateKey].profit = timeSeriesMap[dateKey].income - timeSeriesMap[dateKey].expense;
            }
        });

        // 4. Transform Maps to Arrays
        const categories = Object.keys(categoryMap).map(cat => ({
            name: cat,
            income: categoryMap[cat].income,
            expense: categoryMap[cat].expense,
            value: categoryMap[cat].income + categoryMap[cat].expense
        })).sort((a, b) => b.value - a.value);

        const timeSeries = Object.values(timeSeriesMap).sort((a, b) => a.date.localeCompare(b.date));

        // 5. Calculate Margins
        const netProfit = totalIncome - totalExpense;
        const margin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

        return NextResponse.json({
            summary: {
                totalIncome,
                totalExpense,
                netProfit,
                margin,
                cashIncome: globalCashIncome, // Keep for dashboard card
                cashExpense: globalCashExpense,
                periodCashIncome, // For annual/period reports
                periodBankIncome,
                currentCashBalance: globalCashIncome - globalCashExpense
            },
            categories,
            timeSeries
        }, {
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        });

    } catch (error) {
        console.error('Error fetching financial reports:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
