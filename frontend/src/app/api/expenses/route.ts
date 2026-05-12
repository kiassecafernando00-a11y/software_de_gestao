import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        const where: any = {};
        if (status && status !== 'ALL') {
            where.status = status;
        }

        const expenses = await prisma.expense.findMany({
            where,
            orderBy: { dueDate: 'asc' },
            include: {
                transactions: true
            }
        });
        return NextResponse.json(expenses);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching expenses' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || !session.user.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const userId = session.user.id;

        const body = await request.json();
        const { description, amount, dueDate, supplier, category, isPaid, paymentMethod, deductFromDrawer, date } = body;

        // Helper to parse date safely
        const parseDate = (d: any) => {
            if (!d) return new Date();
            const parsed = new Date(d);
            return isNaN(parsed.getTime()) ? new Date() : parsed;
        };

        const expenseDateObj = parseDate(date || dueDate);
        const today = new Date();
        const parsedAmount = parseFloat(String(amount || '0'));
        const finalAmount = isNaN(parsedAmount) ? 0 : parsedAmount;

        // 1. Resolve Supplier (Name or ID)
        let supplierName = supplier;

        // 2. Session Logic (Retroactive or Open)
        let targetSessionId = null;

        if (isPaid && deductFromDrawer) {
            const isBackdated = date && (
                expenseDateObj.getDate() !== today.getDate() ||
                expenseDateObj.getMonth() !== today.getMonth() ||
                expenseDateObj.getFullYear() !== today.getFullYear()
            );

            if (isBackdated) {
                // Find existing session for that day
                const startOfDay = new Date(expenseDateObj); startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(expenseDateObj); endOfDay.setHours(23, 59, 59, 999);

                const pastSession = await prisma.cashSession.findFirst({
                    where: { userId: userId, startTime: { gte: startOfDay, lte: endOfDay } }
                });

                if (pastSession) {
                    targetSessionId = pastSession.id;
                } else {
                    // Create Retroactive CLOSED Session
                    const newSession = await prisma.cashSession.create({
                        data: {
                            userId: userId,
                            status: 'CLOSED',
                            startTime: expenseDateObj,
                            endTime: expenseDateObj,
                            initialAmount: 0
                        }
                    });
                    targetSessionId = newSession.id;
                }
            } else {
                // Find Open Session
                const activeSession = await prisma.cashSession.findFirst({
                    where: { userId: userId, status: 'OPEN' }
                });
                if (activeSession) {
                    targetSessionId = activeSession.id;
                }
            }
        }

        // 3. Create Expense
        const expense = await prisma.expense.create({
            data: {
                description: String(description || 'Sem descrição'),
                amount: finalAmount,
                dueDate: expenseDateObj,
                supplierName: String(supplierName || 'Despesa Geral'),
                category: String(category || 'Despesas Gerais'),
                status: isPaid ? 'PAID' : 'OPEN',
                paidAmount: isPaid ? finalAmount : 0,
            }
        });

        // 4. Create Transaction if Paid
        if (isPaid) {
            await prisma.transaction.create({
                data: {
                    type: 'EXPENSE',
                    category: String(category || 'Despesas Gerais'),
                    amount: finalAmount,
                    description: `Pagamento: ${description}`,
                    date: expenseDateObj,
                    paymentMethod: paymentMethod || 'CASH',
                    status: 'COMPLETED',
                    expenseId: expense.id,
                    sessionId: targetSessionId, // Linked to session if found
                    userId: userId
                }
            });

            // Update session total if linked
            if (targetSessionId) {
                // We could recalculate, but usually simpler to just let the report calc it or trigger a recalc endpoint. 
                // Currently, dashboard aggregates transactions.
            }
        }

        return NextResponse.json(expense);
    } catch (error: any) {
        console.error("Error creating expense:", error);
        return NextResponse.json({ error: error.message || 'Error creating expense' }, { status: 500 });
    }
}
