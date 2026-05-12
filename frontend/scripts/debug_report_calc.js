const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { startOfDay, endOfDay, parseISO, eachDayOfInterval, isSameDay, format } = require('date-fns');

async function main() {
    try {
        const startDateParam = '2026-01-01';
        const endDateParam = '2026-01-31';

        const startDate = startOfDay(parseISO(startDateParam));
        const endDate = endOfDay(parseISO(endDateParam));

        console.log('Start:', startDate);
        console.log('End:', endDate);
        console.log('');

        // Fetch all invoices
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { not: 'CANCELLED' }
            }
        });

        const expenses = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE'
            }
        });

        console.log('Found', invoices.length, 'invoices');
        console.log('Found', expenses.length, 'expenses');
        console.log('');

        // Generate days
        const days = eachDayOfInterval({ start: startDate, end: endDate });
        console.log('Days in range:', days.length);
        console.log('');

        // Aggregate
        const report = days.map(day => {
            const dayInvoices = invoices.filter(inv => isSameDay(inv.date, day));
            const totalSales = dayInvoices.reduce((sum, inv) => sum + inv.total, 0);

            const dayExpenses = expenses.filter(exp => isSameDay(exp.date, day));
            const totalExpenses = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);

            return {
                date: format(day, 'yyyy-MM-dd'),
                sales: totalSales,
                expenses: totalExpenses,
                balance: totalSales - totalExpenses
            };
        });

        const summary = {
            totalSales: report.reduce((acc, cur) => acc + cur.sales, 0),
            totalExpenses: report.reduce((acc, cur) => acc + cur.expenses, 0),
            netBalance: report.reduce((acc, cur) => acc + cur.balance, 0)
        };

        console.log('=== SUMMARY ===');
        console.log('Total Sales:', summary.totalSales);
        console.log('Total Expenses:', summary.totalExpenses);
        console.log('Net Balance:', summary.netBalance);
        console.log('');

        console.log('=== DAILY BREAKDOWN (non-zero days only) ===');
        report.filter(r => r.sales > 0 || r.expenses > 0).forEach(r => {
            console.log(`${r.date}: Sales=${r.sales}, Expenses=${r.expenses}, Balance=${r.balance}`);
        });

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
