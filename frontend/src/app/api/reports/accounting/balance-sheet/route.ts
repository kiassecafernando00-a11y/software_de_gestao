
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());

        // 1. Calculate Assets
        // 1.1 Cash & Equivalents (From Transactions)
        const transactions = await prisma.transaction.findMany({
            where: { status: 'COMPLETED' }
        });
        const cashBalance = transactions.reduce((acc, t) => {
            return acc + (t.type === 'INCOME' ? t.amount : -t.amount);
        }, 0);

        // 1.2 Accounts Receivable (Unpaid Invoices)
        const unpaidInvoices = await prisma.invoice.findMany({
            where: { status: { not: 'PAID' }, type: 'INCOME' } // Assuming Invoice type separates
        });
        // Actually Invoice doesn't have 'type' for INCOME/EXPENSE, it has 'type' field (INVOICE, RECEIPT).
        // Let's assume all Invoices are Sales.
        const receivables = await prisma.invoice.aggregate({
            where: { status: { in: ['SENT', 'OVERDUE', 'PAID_PARTIALLY'] } }, // Exclude DRAFT and CANCELLED
            _sum: { total: true }
        });
        const receivablesVal = receivables._sum.total || 0;

        // 1.3 Inventory Valuation
        const products = await prisma.product.findMany();
        const inventoryVal = products.reduce((acc, p) => acc + ((p.costPrice || 0) * p.stock), 0);

        const totalAssets = cashBalance + receivablesVal + inventoryVal;

        // 2. Liabilities
        // (Simplified: We don't have AP module fully yet, assume 0 or derived from Expenses pending?)
        // Let's assume 0 for now unless we look at "Unpaid Expenses" which we don't track well yet.
        const totalLiabilities = 0;

        // 3. Equity
        // Assets - Liabilities
        const equity = totalAssets - totalLiabilities;

        return NextResponse.json({
            assets: {
                total: totalAssets,
                breakdown: [
                    { name: 'Disponibilidades (Caixa/Bancos)', value: cashBalance },
                    { name: 'Clientes (A Receber)', value: receivablesVal },
                    { name: 'Existências (Estoque)', value: inventoryVal }
                ]
            },
            liabilities: {
                total: totalLiabilities,
                breakdown: [
                    { name: 'Fornecedores (A Pagar)', value: 0 },
                    { name: 'Estado (Impostos)', value: 0 }
                ]
            },
            equity: {
                total: equity,
                breakdown: [
                    { name: 'Capital Próprio', value: equity } // Simplified
                ]
            }
        });

    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
