
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31, 23, 59, 59);

        // Fetch Invoices and map to Journal Lines
        const invoices = await prisma.invoice.findMany({
            where: { date: { gte: startDate, lte: endDate }, status: { not: 'CANCELLED' } },
            include: { client: true }
        });

        // Fetch Transactions (Expenses)
        const expenses = await prisma.transaction.findMany({
            where: { date: { gte: startDate, lte: endDate }, type: 'EXPENSE' }
        });

        const lines: any[] = [];

        // Map Invoices -> Debit Client/Cash, Credit Revenue
        invoices.forEach(inv => {
            lines.push({
                date: inv.date,
                description: `Venda FT ${inv.invoiceNo || inv.id} - ${inv.client?.name || 'Cliente Final'}`,
                account: '1.3 - Clientes (Receber)', // Debit
                debit: inv.total,
                credit: 0
            });
            lines.push({
                date: inv.date,
                description: `Receita de Venda FT ${inv.invoiceNo || inv.id}`,
                account: '4.1 - Venda de Mercadorias', // Credit
                debit: 0,
                credit: inv.total
            });
        });

        // Map Expenses -> Debit Expense, Credit Cash
        expenses.forEach(exp => {
            lines.push({
                date: exp.date,
                description: exp.description || exp.category || 'Despesa',
                account: `5.2 - ${exp.category || 'Despesas Gerais'}`, // Debit
                debit: exp.amount,
                credit: 0
            });
            lines.push({
                date: exp.date,
                description: 'Pagamento de Despesa',
                account: '1.1 - Caixa Geral', // Credit
                debit: 0,
                credit: exp.amount
            });
        });

        // Sort by date
        lines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return NextResponse.json(lines);

    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
