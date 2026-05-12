import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // 1. Fetch Loan to check existence and linked interactions
        const loan = await prisma.loan.findUnique({
            where: { id },
            // We don't necessarily need to fetch relations if we just rely on cascade or manual cleanup queries
        });

        if (!loan) {
            return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
        }

        // Parse query params for refund method
        const { searchParams } = new URL(request.url);
        const refundMethod = searchParams.get('refundMethod'); // 'CASH', 'BANK', 'NONE'

        // 2. Database Transaction to clean up
        await prisma.$transaction(async (tx) => {
            // A. If there is a Transaction linked to this loan (origin = MANUAL, loanId = id), delete it.
            // This effectively "returns" the cash if the session is still open and we implement recalc, 
            // OR simply removes the record of the expense.

            // Find linked transaction(s) - usually just one for creation
            const linkedTransactions = await tx.transaction.findMany({
                where: { loanId: id }
            });

            for (const t of linkedTransactions) {
                await tx.transaction.delete({ where: { id: t.id } });

                if (refundMethod === 'CASH' && t.sessionId) {
                    const sessionTrans = await tx.cashSession.findUnique({ where: { id: t.sessionId } });
                    if (sessionTrans && sessionTrans.status === 'OPEN') {
                        // Revert the amount
                        if (t.type === 'EXPENSE') {
                            await tx.cashSession.update({
                                where: { id: t.sessionId },
                                data: { calculatedTotal: { increment: t.amount } }
                            });
                        } else if (t.type === 'INCOME') {
                            await tx.cashSession.update({
                                where: { id: t.sessionId },
                                data: { calculatedTotal: { decrement: t.amount } }
                            });
                        }
                    }
                }
            }

            // B. Delete the Loan itself
            await tx.loan.delete({ where: { id } });
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting loan:', error);
        return NextResponse.json({ error: 'Failed to delete loan' }, { status: 500 });
    }
}
