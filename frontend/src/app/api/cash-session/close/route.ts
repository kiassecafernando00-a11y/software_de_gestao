import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const body = await request.json();
        const { declaredTotal } = body; // Optional: user entered amount

        // Find active session
        const activeSession = await prisma.cashSession.findFirst({
            where: {
                userId: user.id,
                status: 'OPEN'
            },
            include: {
                transactions: true, // Only fetch if not too many, otherwise aggregation better
                invoices: true
            }
        });

        if (!activeSession) {
            return NextResponse.json({ error: 'No open session found' }, { status: 404 });
        }

        // Calculate totals from linked transactions/invoices
        // We can use aggregate for better performance
        const aggregations = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'INCOME' // Assuming we care about income for closure, but could be net
            },
            _sum: {
                amount: true
            }
        });

        const totalIncome = aggregations._sum.amount || 0;
        const calculatedTotal = activeSession.initialAmount + totalIncome; // Verify logic: does initial amount count towards total cash? Usually yes.

        // Also consider expenses if they are taken from cash
        const expensesAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'EXPENSE'
            },
            _sum: {
                amount: true
            }
        });
        const totalExpense = expensesAgg._sum.amount || 0;

        // User requested to EXCLUDE initialAmount from the final calculation
        // Final = Income - Expenses
        const finalCalculated = totalIncome - totalExpense;

        const updatedSession = await prisma.cashSession.update({
            where: { id: activeSession.id },
            data: {
                status: 'CLOSED',
                endTime: new Date(),
                calculatedTotal: finalCalculated,
                declaredTotal: declaredTotal !== undefined ? Number(declaredTotal) : null,
                difference: declaredTotal !== undefined ? (Number(declaredTotal) - finalCalculated) : 0
            }
        });

        return NextResponse.json(updatedSession);

    } catch (error) {
        console.error('Error closing cash session:', error);
        return NextResponse.json({ error: 'Failed to close session' }, { status: 500 });
    }
}
