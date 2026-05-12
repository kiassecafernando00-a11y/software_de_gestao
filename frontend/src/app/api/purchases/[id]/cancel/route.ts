
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userRole = (session.user as any).role;
        if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
            return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
        }

        const { id } = await params;

        // 1. Get Purchase to verify existence
        const purchase = await prisma.purchase.findUnique({
            where: { id },
            include: { items: true }
        });

        if (!purchase) {
            return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
        }

        if (purchase.status === 'CANCELLED') {
            return NextResponse.json({ error: 'Already cancelled' }, { status: 400 });
        }

        // 2. Perform Cancellation Transaction
        await prisma.$transaction(async (tx) => {
            // A. Update Status
            await tx.purchase.update({
                where: { id },
                data: { status: 'CANCELLED' }
            });

            // B. Reverse Stock (if products involved)
            for (const item of purchase.items) {
                if (item.productId) {
                    // Decrement stock (reverse of ENTRY)
                    await tx.product.update({
                        where: { id: item.productId },
                        data: { stock: { decrement: item.quantity } }
                    });

                    // Log Movement (EXIT / ADJUSTMENT)
                    await tx.stockMovement.create({
                        data: {
                            productId: item.productId,
                            type: 'ADJUSTMENT',
                            quantity: -item.quantity, // Negative to show removal/correction? Or just quantity with type EXIT. Using ADJUSTMENT is safer.
                            reason: `Cancelamento Compra #${purchase.reference || id}`
                        }
                    });
                }
            }

            // C. Reverse Finance (Compensating Transaction)
            // If it was a paid expense (assumed yes as status was RECEIVED), return money to cash.
            // Check for active session of the user cancelling (or original user? Use current user)
            const activeSession = await tx.cashSession.findFirst({
                where: {
                    userId: (session.user as any).id,
                    status: 'OPEN'
                }
            });

            if (activeSession) {
                await tx.transaction.create({
                    data: {
                        type: 'INCOME', // Income to Session = Money In (Reverse Expense)
                        category: 'ESTORNO_DESPESA',
                        amount: purchase.paidAmount || purchase.total,
                        date: new Date(),
                        description: `Estorno: Cancelamento Despesa #${purchase.reference || purchase.items[0]?.description}`,
                        paymentMethod: 'CASH', // Assuming cash return
                        status: 'COMPLETED',
                        sessionId: activeSession.id,
                        userId: (session.user as any).id,
                        origin: 'ADJUSTMENT'
                    }
                });
            }
        });

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error('Error cancelling purchase:', error);
        return NextResponse.json({ error: 'Failed to cancel purchase' }, { status: 500 });
    }
}
