import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        // Default to last 30 days if needed, but for MVP we fetch all-time or let frontend filter

        // 1. Calculate General Cash Flow from Transactions
        const transactions = await prisma.transaction.groupBy({
            by: ['type'],
            _sum: {
                amount: true
            }
        });

        const income = transactions.find(t => t.type === 'INCOME')?._sum.amount || 0;
        const expense = transactions.find(t => t.type === 'EXPENSE')?._sum.amount || 0;
        const profit = income - expense;

        // 2. Personal Expenses (Specific Category)
        const personalExpenses = await prisma.transaction.aggregate({
            _sum: { amount: true },
            where: {
                type: 'EXPENSE',
                category: {
                    contains: 'Pessoal', // Convention: "Retirada Pessoal", "Despesa Pessoal"
                }
            }
        });

        // 3. Pending Revenue (Unpaid Invoices)
        const pendingInvoices = await prisma.invoice.aggregate({
            _sum: { total: true },
            where: {
                status: 'DRAFT', // or PENDING if we had it, currently DRAFT/PROFORMA might be separate. 
                // Let's assume we want to know what is "Closed" vs "Open".
                // Schema says: status String @default("DRAFT") // DRAFT, PAID, CANCELLED
                // So DRAFT is unpaid.
            }
        });

        // 4. Sales Count
        const salesCount = await prisma.invoice.count({
            where: { type: 'INVOICE' } // Exclude PROFORMA
        });

        return NextResponse.json({
            summary: {
                income,
                expense,
                profit,
                personalExpenses: personalExpenses._sum.amount || 0,
                pendingRevenue: pendingInvoices._sum.total || 0,
                salesCount
            }
        });

    } catch (error) {
        console.error('Reports API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
    }
}
