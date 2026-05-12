import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
    req: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    console.log('Cancel Expense Request:', params.id);
    try {
        const session = await getServerSession(authOptions);
        console.log('Session User:', session?.user?.name, 'Role:', session?.user?.role);

        if (!session) {
            console.log('No session found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Only ADMIN and MANAGER can cancel expenses
        if (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const expenseId = params.id;

        let reason = '';
        try {
            const body = await req.json();
            reason = body.reason;
        } catch (e) {
            // Body might be empty, ignore
        }

        // Get the expense
        const expense = await prisma.expense.findUnique({
            where: { id: expenseId },
            include: {
                transactions: true
            }
        });

        if (!expense) {
            return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
        }

        // Check if already cancelled
        if (expense.status === 'CANCELLED') {
            return NextResponse.json({ error: 'Expense already cancelled' }, { status: 400 });
        }

        // Update expense status to CANCELLED
        const updatedExpense = await prisma.expense.update({
            where: { id: expenseId },
            data: {
                status: 'CANCELLED',
                description: `${expense.description}\n[CANCELADA] Motivo: ${reason || 'Não especificado'}`
            }
        });

        // Get the expense transaction to find sessionId
        const expenseTransaction = expense.transactions.find(t => t.type === 'EXPENSE');
        const sessionId = expenseTransaction?.sessionId;

        // Create refund transaction (reversal)
        // When expense is cancelled, we ADD the amount back (it was previously subtracted)
        const refundTransaction = await prisma.transaction.create({
            data: {
                type: 'REFUND',
                category: 'ESTORNO_DESPESA',
                amount: expense.amount,
                description: `Estorno de Despesa: ${expense.description}${reason ? ` - ${reason}` : ''}`,
                date: new Date(),
                userId: session.user.id,
                expenseId: expense.id,
                sessionId: sessionId,
                paymentMethod: expenseTransaction?.paymentMethod || 'CASH'
            }
        });

        // Recalculate cash session total if expense was part of a session
        if (sessionId) {
            const sessionTransactions = await prisma.transaction.findMany({
                where: {
                    sessionId: sessionId,
                    type: { in: ['INCOME', 'EXPENSE', 'REFUND'] }
                }
            });

            const calculatedTotal = sessionTransactions.reduce((sum, t) => {
                if (t.type === 'INCOME') return sum + t.amount;
                if (t.type === 'EXPENSE') return sum - t.amount;
                if (t.type === 'REFUND') return sum + t.amount; // Refund adds back
                return sum;
            }, 0);

            await prisma.cashSession.update({
                where: { id: sessionId },
                data: { calculatedTotal }
            });
        }

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: session.user.id,
                action: 'CANCEL_EXPENSE',
                entity: 'Expense',
                entityId: expenseId,
                details: JSON.stringify({
                    description: expense.description,
                    amount: expense.amount,
                    reason: reason || 'Não especificado',
                    refundTransactionId: refundTransaction.id
                })
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Despesa cancelada com sucesso. Valor devolvido ao fundo.',
            expense: updatedExpense,
            refundTransaction
        });

    } catch (error: any) {
        console.error('CRITICAL ERROR cancelling expense:', error);
        console.error('Stack:', error.stack);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
