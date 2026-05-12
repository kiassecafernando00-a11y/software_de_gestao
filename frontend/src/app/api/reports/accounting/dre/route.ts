
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31, 23, 59, 59);

        // 1. Revenue (Vendas)
        const sales = await prisma.invoice.aggregate({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { not: 'CANCELLED' }
            },
            _sum: { total: true }
        });
        const grossRevenue = sales._sum.total || 0;

        // 2. Direct Costs (CMV - Custo das Mercadorias Vendidas)
        // Approximate: Sum(Item.Quantity * Product.CostPrice)
        const invoiceItems = await prisma.invoiceItem.findMany({
            where: {
                invoice: {
                    date: { gte: startDate, lte: endDate },
                    status: { not: 'CANCELLED' }
                }
            },
            include: { product: true }
        });

        const cogs = invoiceItems.reduce((acc, item) => {
            const cost = item.product?.costPrice || 0;
            return acc + (cost * item.quantity);
        }, 0);

        const grossProfit = grossRevenue - cogs;

        // 3. Operational Expenses
        const expenses = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE'
            }
        });

        const totalExpenses = expenses.reduce((acc, t) => acc + t.amount, 0);

        // 4. Taxes (Real calculation from Invoices - Matching Tax Map logic)
        // Fetch InvoiceItems to calculate tax accurately
        const taxItems = await prisma.invoiceItem.findMany({
            where: {
                invoice: {
                    date: { gte: startDate, lte: endDate },
                    status: { not: 'CANCELLED' }
                }
            },
            include: { product: true, service: true }
        });

        const taxes = taxItems.reduce((acc, item) => {
            const ref = item.product || item.service;
            const isExempt = !!ref?.taxExemptionCode;
            const rate = isExempt ? 0 : (ref?.taxRate || 14);

            if (rate > 0) {
                // Inclusive Tax Logic: Tax = Total - (Total / (1 + rate/100))
                const base = item.total / (1 + (rate / 100));
                return acc + (item.total - base);
            }
            return acc;
        }, 0);

        const netIncome = grossProfit - totalExpenses - taxes;

        return NextResponse.json({
            revenue: { total: grossRevenue, label: 'Receita Operacional Bruta' },
            costs: { total: cogs, label: '(-) Custo das Vendas (CMV)' },
            grossProfit: { total: grossProfit, label: '(=) Lucro Bruto' },
            expenses: { total: totalExpenses, label: '(-) Despesas Operacionais' },
            taxes: { total: taxes, label: '(-) Impostos' },
            netIncome: { total: netIncome, label: '(=) Resultado Líquido' }
        });

    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
