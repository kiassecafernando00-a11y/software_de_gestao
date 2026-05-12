import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { startOfDay, endOfDay, subDays, differenceInMinutes, format } from 'date-fns';

export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = session.user.id;
        const today = new Date();
        const startDate = startOfDay(today);
        const endDate = endOfDay(today);
        const yesterday = subDays(today, 1);
        const yesterdayStart = startOfDay(yesterday);
        const yesterdayEnd = endOfDay(yesterday);

        const { searchParams } = new URL(req.url);
        const queryBranchId = searchParams.get('branchId');

        // Check cash session
        const openSession = await prisma.cashSession.findFirst({
            where: { userId, status: 'OPEN' },
            orderBy: { startTime: 'desc' }
        });

        if (!openSession) {
            return NextResponse.json({
                cashReceived: 0, tpaReceived: 0, expenses: 0, netBalance: 0,
                sessionClosed: true, message: 'Caixa fechado. Abra o caixa para começar.',
                recentSales: [], salesByHour: [], topProducts: [], alerts: [],
                previousDayStats: { sales: 0, growth: 0 }, cashSessionStart: null, dailyGoal: 50000
            });
        }

        const userRole = session.user.role || 'USER';
        // @ts-ignore
        const sessionBranchId = session.user.branchId;

        // Fix: If Admin/Manager, show ALL sales for the day or filter by branchId.
        const filter: any = {};
        const activeBranchId = (userRole === 'ADMIN' || userRole === 'MANAGER')
            ? queryBranchId
            : sessionBranchId;

        if (activeBranchId) {
            filter.branchId = activeBranchId;
        }

        if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
            filter.userId = userId;
        }

        // Cash payments
        const cashPayments = await prisma.transaction.findMany({
            where: { date: { gte: startDate, lte: endDate }, type: 'INCOME', paymentMethod: 'CASH', ...filter }
        });
        const cashReceived = cashPayments.reduce((sum, t) => sum + t.amount, 0);

        // TPA payments
        const tpaPayments = await prisma.transaction.findMany({
            where: { date: { gte: startDate, lte: endDate }, type: 'INCOME', paymentMethod: { in: ['TPA', 'TRANSFER', 'TRANSFERENCIA'] }, ...filter }
        });
        const tpaReceived = tpaPayments.reduce((sum, t) => sum + t.amount, 0);

        // Expenses
        const expenseTransactions = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE',
                expense: {
                    status: { not: 'CANCELLED' }
                },
                ...filter
            }
        });
        const expenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

        const netBalance = (cashReceived + tpaReceived) - expenses;

        // Recent sales (last 10 invoices)
        const recentInvoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { not: 'CANCELLED' },
                ...filter
            },
            orderBy: { date: 'desc' },
            take: 10,
            select: { id: true, invoiceNo: true, total: true, date: true }
        });

        const recentSales = recentInvoices.map(inv => ({
            id: inv.id,
            invoiceNo: inv.invoiceNo || `#${inv.id}`,
            amount: inv.total,
            time: format(inv.date, 'HH:mm'),
            paymentMethod: 'CASH' // Simplified for now
        }));

        // Sales by hour (8am to 8pm)
        const salesByHour = Array.from({ length: 13 }, (_, i) => {
            const hour = i + 8;
            return { hour: `${hour}h`, amount: 0 };
        });

        recentInvoices.forEach(inv => {
            const hour = inv.date.getHours();
            if (hour >= 8 && hour <= 20) {
                salesByHour[hour - 8].amount += inv.total;
            }
        });

        // Top products
        const invoiceItems = await prisma.invoiceItem.findMany({
            where: {
                invoice: {
                    date: { gte: startDate, lte: endDate },
                    status: { not: 'CANCELLED' },
                    ...filter
                }
            },
            include: { product: true }
        });

        const productMap = new Map<string, { name: string; quantity: number; total: number }>();
        invoiceItems.forEach(item => {
            const key = item.productId || 'unknown';
            const name = item.product?.name || item.description || 'Produto';
            const existing = productMap.get(key) || { name, quantity: 0, total: 0 };
            existing.quantity += item.quantity;
            existing.total += (item.product?.price || 0) * item.quantity;
            productMap.set(key, existing);
        });

        const topProducts = Array.from(productMap.values())
            .sort((a, b) => b.total - a.total)
            .slice(0, 5);

        // Alerts
        const alerts: Array<{ type: string; message: string }> = [];
        const lowStockProducts = await prisma.product.findMany({
            where: { stock: { lt: 5 } },
            take: 3
        });
        lowStockProducts.forEach(p => {
            alerts.push({ type: 'warning', message: `${p.name} - Estoque baixo (${p.stock})` });
        });

        // Yesterday stats
        const yesterdayInvoices = await prisma.invoice.findMany({
            where: {
                date: { gte: yesterdayStart, lte: yesterdayEnd },
                status: { not: 'CANCELLED' },
                ...filter
            }
        });
        const yesterdaySales = yesterdayInvoices.reduce((sum, inv) => sum + inv.total, 0);
        const todaySales = cashReceived + tpaReceived;
        const growth = yesterdaySales > 0 ? ((todaySales - yesterdaySales) / yesterdaySales) * 100 : 0;

        return NextResponse.json({
            cashReceived,
            tpaReceived,
            expenses,
            netBalance,
            sessionClosed: false,
            message: null,
            userName: session.user.name,
            recentSales,
            salesByHour,
            topProducts,
            alerts,
            previousDayStats: { sales: yesterdaySales, growth },
            cashSessionStart: openSession.startTime,
            dailyGoal: 50000
        });

    } catch (error) {
        console.error('Error fetching daily cash flow:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
