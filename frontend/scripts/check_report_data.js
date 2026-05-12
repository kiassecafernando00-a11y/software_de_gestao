const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Checking Report Data for January 2026...\n');

        // Get all invoices for January 2026
        const invoices = await prisma.invoice.findMany({
            where: {
                date: {
                    gte: new Date('2026-01-01'),
                    lte: new Date('2026-01-31')
                },
                status: {
                    not: 'CANCELLED'
                }
            },
            select: {
                id: true,
                invoiceNo: true,
                total: true,
                status: true,
                date: true,
                userId: true
            }
        });

        const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);

        console.log('=== VENDAS (INVOICES) ===');
        console.log('Total Invoices:', invoices.length);
        console.table(invoices);
        console.log('Total de Vendas:', totalSales, 'Kz\n');

        // Get all expenses for January 2026
        const expenses = await prisma.transaction.findMany({
            where: {
                date: {
                    gte: new Date('2026-01-01'),
                    lte: new Date('2026-01-31')
                },
                type: 'EXPENSE'
            },
            select: {
                id: true,
                amount: true,
                description: true,
                date: true,
                userId: true
            }
        });

        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        console.log('=== DESPESAS (EXPENSES) ===');
        console.log('Total Expenses:', expenses.length);
        console.table(expenses);
        console.log('Total de Despesas:', totalExpenses, 'Kz\n');

        const netBalance = totalSales - totalExpenses;

        console.log('=== RESUMO ===');
        console.log('Total de Vendas:', totalSales + ' Kz');
        console.log('Total de Despesas:', totalExpenses + ' Kz');
        console.log('Saldo Líquido:', netBalance + ' Kz');

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
