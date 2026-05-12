import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { amount, method, accountId, sessionId, description } = await request.json();

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'O valor deve ser maior que 0' }, { status: 400 });
        }

        const expense = await prisma.expense.findUnique({
            where: { id: id }
        });

        if (!expense) {
            return NextResponse.json({ error: 'Despesa não encontrada' }, { status: 404 });
        }

        const remainingAmount = expense.amount - expense.paidAmount;
        if (amount > remainingAmount) {
            return NextResponse.json({ error: 'O valor digitado é maior que o saldo em dívida.' }, { status: 400 });
        }

        // Run transaction
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Update expense
            const newPaidAmount = expense.paidAmount + amount;
            const newStatus = newPaidAmount >= expense.amount ? 'PAID' : 'PARTIAL';

            const updatedExpense = await tx.expense.update({
                where: { id: expense.id },
                data: {
                    paidAmount: newPaidAmount,
                    status: newStatus
                }
            });

            // 2. Create Transaction
            const transaction = await tx.transaction.create({
                data: {
                    type: 'EXPENSE',
                    amount: amount,
                    category: 'SUPPLIER_PAYMENT',
                    paymentMethod: method || 'BANK_TRANSFER',
                    status: 'COMPLETED',
                    description: description || `Pagamento a Fornecedor: Doc ${expense.id.slice(-6).toUpperCase()}`,
                    userId: session.user.id,
                    bankAccountId: accountId || null,
                    sessionId: sessionId || null,
                    expenseId: expense.id
                }
            });

            // 3. Update Bank or Cash Session Balance if applicable
            if (accountId) {
                await tx.bankAccount.update({
                    where: { id: accountId },
                    data: { balance: { decrement: amount } }
                });
            } else if (sessionId) {
                await tx.cashSession.update({
                    where: { id: sessionId },
                    data: { calculatedTotal: { decrement: amount } }
                });
            }

            return { updatedExpense, transaction };
        });

        return NextResponse.json(result);

    } catch (error: any) {
        console.error('Error processing expense payment:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
