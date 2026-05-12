
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> } // Updated for Next.js 15
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: loanId } = await params;
        const body = await request.json();
        const { amount, paymentMethod = 'CASH', notes } = body;

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
        }

        // Get Active Session
        const activeSession = await prisma.cashSession.findFirst({
            where: { userId: session.user.id, status: 'OPEN' }
        });
        if (!activeSession) {
            return NextResponse.json({ error: 'Open cash session required to register payment' }, { status: 400 });
        }

        const result = await prisma.$transaction(async (tx) => {
            const loan = await tx.loan.findUnique({ where: { id: loanId } });
            if (!loan) throw new Error('Loan not found');

            const newPaidAmount = loan.paidAmount + amount;
            let newStatus = loan.status;

            if (newPaidAmount >= loan.total) {
                newStatus = 'PAID';
            } else if (newPaidAmount > 0) {
                // If it was some other status, maybe move to PARTIAL? 
                // Currently keeping ACTIVE unless PAID, or we can use specific logic
            }

            // Create Transaction (Incoming Money)
            await tx.transaction.create({
                data: {
                    type: 'INCOME',
                    category: 'Reembolso Empréstimo',
                    amount: amount,
                    description: `Pgto. Empréstimo ${loan.borrowerName} (${notes || ''})`,
                    userId: session.user.id,
                    sessionId: activeSession.id,
                    status: 'COMPLETED',
                    paymentMethod: paymentMethod,
                    origin: 'MANUAL',
                    loanId: loan.id
                }
            });

            // Update Session Total
            await tx.cashSession.update({
                where: { id: activeSession.id },
                data: { calculatedTotal: { increment: amount } }
            });

            // Update Loan
            return await tx.loan.update({
                where: { id: loanId },
                data: {
                    paidAmount: newPaidAmount,
                    status: newStatus
                }
            });
        });

        return NextResponse.json(result);

    } catch (error: any) {
        console.error('Error processing loan payment:', error);
        return NextResponse.json({ error: error.message || 'Error processing payment' }, { status: 500 });
    }
}
