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
        const { beneficiary, amount, date, useCashDrawer, paymentMethod } = body;

        if (!beneficiary || !amount || amount <= 0) {
            return NextResponse.json({ error: 'Beneficiário e Valor são obrigatórios.' }, { status: 400 });
        }

        // Determine effective method
        // If frontend sends 'paymentMethod', use it. Else fall back to useCashDrawer logic.
        const effectiveMethod = paymentMethod || (useCashDrawer ? 'CASH' : 'BANK_TRANSFER');
        const isCash = effectiveMethod === 'CASH';

        // Parse payment amount
        let remainingPayment = parseFloat(amount);
        const paymentDate = date ? new Date(date) : new Date();

        // 1. Find or Create Session (ONLY IF CASH)
        let sessionId = null;
        if (isCash) {
            const user = await prisma.user.findUnique({ where: { email: session.user.email } });
            if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

            // Check for Open Session
            const activeSession = await prisma.cashSession.findFirst({
                where: { userId: user.id, status: 'OPEN' }
            });

            if (activeSession) {
                sessionId = activeSession.id;
            } else {
                // Determine if date is backdated
                const today = new Date();
                const isBackdated = paymentDate.getDate() !== today.getDate() ||
                    paymentDate.getMonth() !== today.getMonth() ||
                    paymentDate.getFullYear() !== today.getFullYear();

                if (isBackdated) {
                    // Backdated Logic: Find/Create Closed Session
                    const startOfDay = new Date(paymentDate); startOfDay.setHours(0, 0, 0, 0);
                    const endOfDay = new Date(paymentDate); endOfDay.setHours(23, 59, 59, 999);

                    const pastSession = await prisma.cashSession.findFirst({
                        where: { userId: user.id, startTime: { gte: startOfDay, lte: endOfDay } }
                    });

                    if (pastSession) {
                        sessionId = pastSession.id;
                    } else {
                        const newSession = await prisma.cashSession.create({
                            data: {
                                userId: user.id,
                                status: 'CLOSED',
                                startTime: paymentDate,
                                endTime: paymentDate,
                                initialAmount: 0
                            }
                        });
                        sessionId = newSession.id;
                    }
                } else {
                    return NextResponse.json({ error: 'Caixa Fechado. Abra o caixa para receber no caixa físico.' }, { status: 403 });
                }
            }
        }

        // 2. FIFO Logic: Find Open Loans
        const loans = await prisma.loan.findMany({
            where: {
                borrowerName: beneficiary,
                status: { in: ['PENDING', 'PARTIAL'] }
            },
            orderBy: { date: 'asc' } // Oldest first
        });

        if (loans.length === 0) {
            return NextResponse.json({ error: 'Nenhuma dívida encontrada para este beneficiário.' }, { status: 404 });
        }

        const updatedLoans = [];

        // 3. Process Payments
        for (const loan of loans) {
            if (remainingPayment <= 0) break;

            const debt = loan.amount - loan.paidAmount;
            const paymentForThisLoan = Math.min(remainingPayment, debt);

            // Update Loan
            const updatedLoan = await prisma.loan.update({
                where: { id: loan.id },
                data: {
                    paidAmount: { increment: paymentForThisLoan },
                    status: (loan.paidAmount + paymentForThisLoan) >= loan.amount ? 'PAID' : 'PARTIAL',
                    updatedAt: new Date()
                }
            });

            updatedLoans.push(updatedLoan);
            remainingPayment -= paymentForThisLoan;
        }

        const totalPaid = parseFloat(amount) - remainingPayment;

        // 4. Create Transaction Record
        if (totalPaid > 0) {
            await prisma.transaction.create({
                data: {
                    type: 'INCOME', // Money coming back IN
                    category: 'OUTROS',
                    amount: totalPaid,
                    description: `Devolução Empréstimo: ${beneficiary}`,
                    userId: session.user.id || undefined, // Use session user ID directly
                    sessionId: sessionId, // Can be null if not cash
                    status: 'COMPLETED',
                    paymentMethod: effectiveMethod,
                    date: paymentDate
                }
            });

            // Update Session Total (Increment) if Valid and OPEN and IS CASH
            if (sessionId && isCash) {
                const sessionToUpdate = await prisma.cashSession.findUnique({ where: { id: sessionId } });
                if (sessionToUpdate && sessionToUpdate.status === 'OPEN') {
                    await prisma.cashSession.update({
                        where: { id: sessionId },
                        data: { calculatedTotal: { increment: totalPaid } }
                    });
                }
            }
        }

        return NextResponse.json({
            message: 'Pagamento processado com sucesso',
            totalPaid,
            remainingTroco: remainingPayment,
            loansAffected: updatedLoans.length
        });

    } catch (error: any) {
        console.error("Error processing repayment:", error);
        return NextResponse.json({ error: error.message || 'Error processing repayment' }, { status: 500 });
    }
}
