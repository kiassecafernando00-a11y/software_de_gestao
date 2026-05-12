import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        // Find active session for this user
        const activeSession = await prisma.cashSession.findFirst({
            where: {
                userId: user.id,
                status: 'OPEN'
            }
        });

        if (!activeSession) {
            return NextResponse.json({ session: null });
        }

        // Calculate current totals
        const incomeAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'INCOME'
            },
            _sum: { amount: true }
        });

        // Sum Expenses by Method
        const expenseCashAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'EXPENSE',
                paymentMethod: 'CASH'
            },
            _sum: { amount: true }
        });

        const expenseTransferAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'EXPENSE',
                paymentMethod: { in: ['CARD', 'TRANSFER'] }
            },
            _sum: { amount: true }
        });

        const totalExpenseCash = expenseCashAgg._sum.amount || 0;
        const totalExpenseTransfer = expenseTransferAgg._sum.amount || 0;
        const totalOverallExpense = totalExpenseCash + totalExpenseTransfer;

        // Breakdown Income by Payment Method
        const incomeCashAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'INCOME',
                paymentMethod: 'CASH'
            },
            _sum: { amount: true }
        });

        const incomeMulticaixaAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'INCOME',
                paymentMethod: 'CARD'
            },
            _sum: { amount: true }
        });

        const incomeTransferAgg = await prisma.transaction.aggregate({
            where: {
                sessionId: activeSession.id,
                status: 'COMPLETED',
                type: 'INCOME',
                paymentMethod: 'TRANSFER'
            },
            _sum: { amount: true }
        });

        const totalIncomeCash = incomeCashAgg._sum.amount || 0;
        const totalIncomeMulticaixa = incomeMulticaixaAgg._sum.amount || 0;
        const totalIncomeTransfer = incomeTransferAgg._sum.amount || 0;


        // Expected Cash in Drawer = Initial + Cash Income - Cash Expenses
        // We exclude Card/Transfer income AND Transfer expenses from this "Physical" expectation
        const currentTotal = (activeSession.initialAmount || 0) + totalIncomeCash - totalExpenseCash;

        return NextResponse.json({
            session: {
                ...activeSession,
                currentTotal,
                totalIncome: totalIncomeCash + totalIncomeMulticaixa + totalIncomeTransfer,
                totalExpense: totalOverallExpense,

                // Breakdowns
                totalIncomeCash,
                totalIncomeMulticaixa,
                totalIncomeTransfer,
                totalExpenseCash,
                totalExpenseTransfer
            }
        });
    } catch (error) {
        console.error('Error fetching cash session:', error);
        return NextResponse.json({ error: 'Failed to fetch session' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const body = await request.json();
        const { initialAmount } = body;

        // Check if already has open session
        const existingSession = await prisma.cashSession.findFirst({
            where: {
                userId: user.id,
                status: 'OPEN'
            }
        });

        if (existingSession) {
            return NextResponse.json({ error: 'You already have an open session' }, { status: 400 });
        }

        const newSession = await prisma.cashSession.create({
            data: {
                userId: user.id,
                initialAmount: Number(initialAmount) || 0,
                status: 'OPEN',
                startTime: new Date()
            }
        });

        return NextResponse.json(newSession);

    } catch (error) {
        console.error('Error opening cash session:', error);
        return NextResponse.json({ error: 'Failed to open session' }, { status: 500 });
    }
}
