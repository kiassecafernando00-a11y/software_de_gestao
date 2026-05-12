import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { startOfDay, endOfDay, format, parseISO, eachDayOfInterval, isSameDay } from 'date-fns';

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    if (!startDateParam || !endDateParam) {
        return NextResponse.json({ error: 'Start date and end date are required' }, { status: 400 });
    }

    const startDate = startOfDay(parseISO(startDateParam));
    const endDate = endOfDay(parseISO(endDateParam));

    try {
        // 1. Fetch Invoices (Sales)
        const invoices = await prisma.invoice.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                // Removed status: { not: 'CANCELLED' } to show all in history
                ...(userId ? { userId } : {}), // Filter by user if provided
            },
            select: {
                id: true,
                invoiceNo: true,
                date: true,
                total: true,
                type: true,
                status: true,
                customerName: true,
                userId: true,
                user: {
                    select: { name: true }
                }
            }
        });

        // 2. Fetch Expenses (Transactions type=EXPENSE)
        // Also include Expense Requests that are APPROVED if you track them separately, 
        // but typically actual money out is in Transactions.
        const expenses = await prisma.transaction.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                type: 'EXPENSE',
                ...(userId ? { userId } : {}),
            },
            select: {
                id: true,
                date: true,
                amount: true,
                description: true,
                userId: true,
                user: {
                    select: { name: true }
                }
            }
        });

        // 3. Fetch TPA/Transfer Payments (INCOME transactions with electronic payment methods)
        const tpaPayments = await prisma.transaction.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                type: 'INCOME',
                paymentMethod: {
                    in: ['TPA', 'TRANSFER', 'TRANSFERENCIA']
                },
                ...(userId ? { userId } : {}),
            },
            select: {
                id: true,
                date: true,
                amount: true,
                paymentMethod: true,
                userId: true,
                user: {
                    select: { name: true }
                }
            }
        });

        // 4. Fetch Cash Payments (INCOME transactions with cash payment method)
        const cashPayments = await prisma.transaction.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                type: 'INCOME',
                paymentMethod: 'CASH',
                ...(userId ? { userId } : {}),
            },
            select: {
                id: true,
                date: true,
                amount: true,
                paymentMethod: true,
                userId: true,
                user: {
                    select: { name: true }
                }
            }
        });

        // 5. Generate Date Range bucket
        const days = eachDayOfInterval({ start: startDate, end: endDate });

        // 6. Aggregate by Day
        const report = days.map(day => {
            // Sales for this day
            const dayInvoices = invoices.filter(inv => isSameDay(inv.date, day));
            const totalSales = dayInvoices.reduce((sum, inv) => sum + inv.total, 0);

            // Expenses for this day
            const dayExpenses = expenses.filter(exp => isSameDay(exp.date, day));
            const totalExpenses = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);

            // TPA Payments for this day
            const dayTPA = tpaPayments.filter(tpa => isSameDay(tpa.date, day));
            const totalTPA = dayTPA.reduce((sum, tpa) => sum + tpa.amount, 0);

            // Cash Payments for this day
            const dayCash = cashPayments.filter(cash => isSameDay(cash.date, day));
            const totalCash = dayCash.reduce((sum, cash) => sum + cash.amount, 0);

            return {
                date: format(day, 'yyyy-MM-dd'),
                dateDisplay: format(day, 'dd/MM/yyyy'),
                sales: totalSales,
                expenses: totalExpenses,
                tpaPayments: totalTPA,
                cashPayments: totalCash,
                balance: totalSales - totalExpenses,
                transactionCount: dayInvoices.length + dayExpenses.length + dayTPA.length + dayCash.length,
                // Details could be added here if needed for drill-down
            };
        });

        // 7. Calculate Totals
        const summary = {
            totalSales: report.reduce((acc, cur) => acc + cur.sales, 0),
            totalExpenses: report.reduce((acc, cur) => acc + cur.expenses, 0),
            totalTPA: report.reduce((acc, cur) => acc + cur.tpaPayments, 0),
            totalCash: report.reduce((acc, cur) => acc + cur.cashPayments, 0),
            netBalance: report.reduce((acc, cur) => acc + cur.balance, 0),
        };

        return NextResponse.json({
            data: report,
            summary,
            invoices, // Add the raw invoices list for the history table
            meta: {
                userId,
                period: { start: startDate, end: endDate }
            }
        });

    } catch (error) {
        console.error('Error generating user history report:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
