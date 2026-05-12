import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userRole = session.user.role || 'GUEST';
        const userId = session.user.id;
        const isAdmin = userRole === 'ADMIN';

        // Filters
        const whereClause: any = {};

        // 1. Role Based Filtering
        if (!isAdmin) {
            // "dashboard do operador ... apenas os resultados das vendas que ele faz diariamente"
            whereClause.userId = userId;

            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);

            whereClause.date = {
                gte: startOfToday,
                lte: endOfToday
            };
        } else {
            // Admin can filter by params
            const { searchParams } = new URL(request.url);
            const startDate = searchParams.get('startDate');
            const endDate = searchParams.get('endDate');

            if (startDate && endDate) {
                const sDate = new Date(startDate);
                sDate.setHours(0, 0, 0, 0);

                const eDate = new Date(endDate);
                eDate.setHours(23, 59, 59, 999);

                whereClause.date = {
                    gte: sDate,
                    lte: eDate
                };
            }
        }

        const transactions = await prisma.transaction.findMany({
            where: whereClause,
            orderBy: { date: 'desc' },
            take: 100,
            include: {
                user: { select: { name: true } },
                invoice: {
                    include: {
                        user: { select: { name: true } },
                        items: {
                            include: {
                                product: { select: { name: true } },
                                service: { select: { name: true } }
                            }
                        },
                        cancellationRequests: true
                    }
                }
            }
        });

        // Summary Calculation
        let income = 0;
        let expense = 0;
        let prevIncome = 0;
        let prevExpense = 0;
        let bankIncome = 0;
        let monthlyData = Array(12).fill(0);
        let monthlyExpenseData = Array(12).fill(0);

        // Granular Data (Admin Only)
        let expensesByCategory: { category: string; amount: number }[] = [];
        let dailyExpenses: { date: string; amount: number }[] = [];
        let weeklyExpenses: { date: string; amount: number }[] = [];

        // If Admin, compute extensive stats. If Operator, just sum the 'whereClause' results (Today)
        if (isAdmin) {
            const now = new Date();

            // CHANGED: Show only TODAY's data instead of monthly
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);

            // Current Day Totals
            const currentDayAgg = await prisma.transaction.groupBy({
                by: ['type'],
                where: {
                    status: 'COMPLETED',
                    date: { gte: startOfToday, lte: endOfToday }
                },
                _sum: { amount: true }
            });

            // Previous Day (for growth calculation)
            const startOfYesterday = new Date(startOfToday);
            startOfYesterday.setDate(startOfYesterday.getDate() - 1);
            const endOfYesterday = new Date(endOfToday);
            endOfYesterday.setDate(endOfYesterday.getDate() - 1);

            const prevDayAgg = await prisma.transaction.groupBy({
                by: ['type'],
                where: {
                    status: 'COMPLETED',
                    date: { gte: startOfYesterday, lte: endOfYesterday }
                },
                _sum: { amount: true }
            });

            // Bank Income (Today only)
            const bankIncomeAgg = await prisma.transaction.aggregate({
                where: {
                    type: 'INCOME',
                    status: 'COMPLETED',
                    paymentMethod: { in: ['CARD', 'TRANSFER'] },
                    date: { gte: startOfToday, lte: endOfToday }
                },
                _sum: { amount: true }
            });
            bankIncome = bankIncomeAgg._sum.amount || 0;

            // Today's totals
            income = currentDayAgg.find(x => x.type === 'INCOME')?._sum.amount || 0;
            expense = currentDayAgg.find(x => x.type === 'EXPENSE')?._sum.amount || 0;

            // Yesterday's totals (for comparison)
            prevIncome = prevDayAgg.find(x => x.type === 'INCOME')?._sum.amount || 0;
            prevExpense = prevDayAgg.find(x => x.type === 'EXPENSE')?._sum.amount || 0;

            // Monthly Revenue (Current Year)
            const currentYear = new Date().getFullYear();
            const monthlyRevenue = await prisma.transaction.groupBy({
                by: ['date'],
                where: {
                    type: 'INCOME',
                    status: 'COMPLETED',
                    date: {
                        gte: new Date(`${currentYear}-01-01`),
                        lte: new Date(`${currentYear}-12-31`)
                    }
                },
                _sum: { amount: true }
            });
            monthlyRevenue.forEach(entry => {
                const month = new Date(entry.date).getMonth();
                monthlyData[month] += (entry._sum.amount || 0);
            });

            // Monthly Expenses (Current Year)
            // Reset if needed, or just append. Since it is 0 init, we can just use it.
            // monthlyExpenseData = Array(12).fill(0); 
            const monthlyExpenses = await prisma.transaction.groupBy({
                by: ['date'],
                where: {
                    type: 'EXPENSE',
                    status: 'COMPLETED',
                    date: {
                        gte: new Date(`${currentYear}-01-01`),
                        lte: new Date(`${currentYear}-12-31`)
                    }
                },
                _sum: { amount: true }
            });
            monthlyExpenses.forEach(entry => {
                const month = new Date(entry.date).getMonth();
                monthlyExpenseData[month] += (entry._sum.amount || 0);
            });

            // 1. Distributions (Category)
            const expensesByCategoryAgg = await prisma.transaction.groupBy({
                by: ['category'],
                where: {
                    type: 'EXPENSE',
                    status: 'COMPLETED',
                    date: { gte: new Date(`${currentYear}-01-01`) }
                },
                _sum: { amount: true }
            });
            expensesByCategory = expensesByCategoryAgg.map(e => ({
                category: e.category,
                amount: e._sum.amount || 0
            }));

            // 2. Daily Expenses (Last 30 Days)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const dailyExpensesAgg = await prisma.transaction.groupBy({
                by: ['date'],
                where: {
                    type: 'EXPENSE',
                    status: 'COMPLETED',
                    date: { gte: thirtyDaysAgo }
                },
                _sum: { amount: true }
            });

            dailyExpenses = dailyExpensesAgg.map(e => ({
                date: e.date.toISOString().split('T')[0],
                amount: e._sum.amount || 0
            }));

            // 3. Weekly Activity (Last 7 Days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const weeklyExpensesAgg = await prisma.transaction.groupBy({
                by: ['date'],
                where: {
                    type: 'EXPENSE',
                    status: 'COMPLETED',
                    date: { gte: sevenDaysAgo }
                },
                _sum: { amount: true }
            });
            weeklyExpenses = weeklyExpensesAgg.map(e => ({
                date: e.date.toISOString().split('T')[0],
                amount: e._sum.amount || 0
            }));
        }

        // CHECK FOR ACTIVE SESSION (For Live Dashboard Cards)
        const activeSession = await prisma.cashSession.findFirst({
            where: {
                userId,
                status: 'OPEN'
            }
        });

        // 1. Calculate Summary based on CURRENT FILTERS (whereClause)
        // This respects Date Range, UserId (for operator), etc.
        const summaryAgg = await prisma.transaction.groupBy({
            by: ['type'],
            where: {
                ...whereClause,
                status: 'COMPLETED'
            },
            _sum: { amount: true }
        });

        const filteredIncome = summaryAgg.find(x => x.type === 'INCOME')?._sum.amount || 0;
        const filteredExpense = summaryAgg.find(x => x.type === 'EXPENSE')?._sum.amount || 0;
        const filteredBalance = filteredIncome - filteredExpense;

        // 2. Global Accumulated Fund (Lifetime) - Always calculated for context/Admin
        const globalAgg = await prisma.transaction.groupBy({
            by: ['type'],
            where: { status: 'COMPLETED' },
            _sum: { amount: true }
        });
        const globalIncome = globalAgg.find(x => x.type === 'INCOME')?._sum.amount || 0;
        const globalExpense = globalAgg.find(x => x.type === 'EXPENSE')?._sum.amount || 0;
        const globalBalance = globalIncome - globalExpense;

        // 3. Assign to standard variables (so the return object uses them correctly)
        // If filters are active (or operator default filters), these reflect that period.
        income = filteredIncome;
        expense = filteredExpense;

        // Bank Income (respecting filters)
        const bankIncomeAgg = await prisma.transaction.aggregate({
            where: {
                ...whereClause,
                type: 'INCOME',
                status: 'COMPLETED',
                paymentMethod: { in: ['CARD', 'TRANSFER'] }
            },
            _sum: { amount: true }
        });
        bankIncome = bankIncomeAgg._sum.amount || 0;

        // Session Context (if Operator needs specific session checking, logic remains similar but generalized)
        if (!isAdmin && !activeSession) {
            // Closed session operator sees zero? 
            // Actually, if whereClause is "Today", they should see Total Sold Today even if session closed?
            // "dashboard do operador ... apenas os resultados das vendas que ele faz diariamente"
            // So if they worked morning (session 1) and afternoon (session 2), they should see TOTAL.
            // My new logic does exactly that (Sum of Today). 
            // So I don't need to force it to 0 if session closed, unless requested.
            // Let's keep it as Filtered Income.
        }

        // Calculate Accounts Payable (Unpaid Expenses)
        const unpaidExpenses = await prisma.expense.findMany({
            where: {
                status: { not: 'PAID' }
            },
            select: { amount: true, paidAmount: true }
        });
        const accountsPayable = unpaidExpenses.reduce((acc, curr) => acc + (curr.amount - curr.paidAmount), 0);

        // Calculate Accounts Receivable (Unpaid Invoices)
        const unpaidInvoices = await prisma.invoice.findMany({
            where: {
                // type: 'INCOME', // REMOVED: Invoice type is typically FT/Invoice, not INCOME
                status: { notIn: ['PAID', 'CANCELLED'] },
                // Optional: valid types only if needed, e.g. type: 'INVOICE'
                // For now, removing this filter to catch all unpaid docs
                type: { not: 'RECEIPT' }
            },
            select: {
                id: true,
                invoiceNo: true,
                client: { select: { name: true } },
                customerName: true,
                date: true,
                status: true,
                type: true,
                total: true,
                paidAmount: true
            }
        });
        const accountsReceivable = unpaidInvoices.reduce((acc, curr) => acc + (curr.total - curr.paidAmount), 0);

        // Calculate Overdue Invoices (Total em Atraso)
        const overdueInvoices = await prisma.invoice.findMany({
            where: {
                status: { notIn: ['PAID', 'CANCELLED'] },
                type: { not: 'RECEIPT' },
                dueDate: {
                    lt: new Date() // Less than now = Past Due
                }
            },
            select: { total: true, paidAmount: true }
        });
        const totalOverdue = overdueInvoices.reduce((acc, curr) => acc + (curr.total - curr.paidAmount), 0);

        return NextResponse.json({
            transactions,
            summary: {
                // For Admin, show GLOBAL (Lifetime) stats in the KPI cards
                income: income,
                expense: expense,

                // Balance Field (Frontend looks for 'balance')
                balance: (income - expense),

                periodIncome: income, // Today/Session
                periodExpense: expense, // Today/Session
                bankIncome: bankIncome || 0,
                prevIncome,
                prevExpense,

                periodBalance: income - expense, // Monthly/Session Balance
                totalBalance: globalBalance,     // LIFETIME / ACCUMULATED FUND

                accountsPayable,
                accountsReceivable,
                totalOverdue, // New Field

                accessDenied: false,
                monthlyRevenue: monthlyData,
                monthlyExpenses: monthlyExpenseData, // NEW field

                // New Granular Data
                expensesByCategory,
                dailyExpenses,
                weeklyExpenses
            },
            pendingInvoices: unpaidInvoices.map(inv => ({
                id: inv.id,
                invoiceNo: inv.invoiceNo,
                clientName: inv.client?.name || inv.customerName || 'Cliente Final',
                date: inv.date,
                total: inv.total,
                paidAmount: inv.paidAmount,
                status: inv.status,
                type: inv.type
            }))
        });
    } catch (error) {
        console.error('Error fetching finance data:', error);
        return NextResponse.json({ error: 'Error fetching finance data' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.amount || !body.type || !body.category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // NEW: Session Date Consistency
        const activeSession = await prisma.cashSession.findFirst({
            where: { userId: body.userId, status: 'OPEN' }
        });

        let transactionDate = new Date(body.date || Date.now());

        if (activeSession) {
            const sessionDate = new Date(activeSession.startTime);
            const now = new Date();

            // If session started on a different day (Stale Session), force transaction to session date
            // Check if day/month/year are different
            const isDifferentDay = sessionDate.getDate() !== now.getDate() ||
                sessionDate.getMonth() !== now.getMonth() ||
                sessionDate.getFullYear() !== now.getFullYear();

            if (isDifferentDay) {
                // Use session date but keep current time? No, safer to just use session date.
                // Actually for ordering, we can append current time to session date, but 
                // simplest is just using sessionDate.
                transactionDate = sessionDate;

                // Mark as backdated in description
                body.description = (body.description || '') + ' (Retroativo)';
            }
        }

        const transaction = await prisma.transaction.create({
            data: {
                type: body.type, // INCOME, EXPENSE
                category: body.category,
                amount: parseFloat(body.amount),
                description: body.description,
                date: transactionDate,
                sessionId: activeSession?.id, // Link to session

                // New Fields
                paymentMethod: body.paymentMethod || 'CASH',
                status: body.status || 'COMPLETED',
                origin: body.origin || 'MANUAL',
                proofUrl: body.proofUrl,
                userId: body.userId,
                invoiceId: body.invoiceId ? parseInt(body.invoiceId) : null
            },
        });
        return NextResponse.json(transaction);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error creating transaction' }, { status: 500 });
    }
}
