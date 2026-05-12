import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const amount = parseFloat(body.amount);
        const method = body.paymentMethod || 'CASH';
        const date = body.date ? new Date(body.date) : new Date();

        // 1. Get Expense
        const expense = await prisma.expense.findUnique({ where: { id } });
        if (!expense) return NextResponse.json({ error: 'Expense not found' }, { status: 404 });

        // 2. Create Transaction
        const transaction = await prisma.transaction.create({
            data: {
                type: 'EXPENSE',
                category: expense.category || 'Despesas',
                amount: amount,
                description: `Pagamento Despesa: ${expense.description}`,
                paymentMethod: method,
                date: date,
                expenseId: id,
                status: 'COMPLETED',
                origin: 'EXPENSE_PAYMENT'
            }
        });

        // 3. Update Expense Paid Amount
        const newPaidAmount = (expense.paidAmount || 0) + amount;

        let newStatus = expense.status;
        if (newPaidAmount >= expense.amount) {
            newStatus = 'PAID';
        } else if (newPaidAmount > 0) {
            newStatus = 'PARTIAL';
        }

        const updatedExpense = await prisma.expense.update({
            where: { id },
            data: {
                paidAmount: newPaidAmount,
                status: newStatus
            }
        });

        return NextResponse.json({ success: true, expense: updatedExpense, transaction });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Payment processing failed' }, { status: 500 });
    }
}
