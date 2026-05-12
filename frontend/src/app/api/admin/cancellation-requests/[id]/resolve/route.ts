
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const admin = await prisma.user.findUnique({ where: { email: session.user.email } });
        // Enforce Admin or Manager role
        if (!admin || (admin.role !== 'ADMIN' && admin.role !== 'MANAGER')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const requestId = params.id;
        const { action } = await request.json(); // APPROVED or REJECTED

        if (!['APPROVED', 'REJECTED'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const cancellationRequest = await prisma.invoiceCancellationRequest.findUnique({
            where: { id: requestId },
            include: { invoice: true }
        });

        if (!cancellationRequest) return NextResponse.json({ error: 'Request not found' }, { status: 404 });
        if (cancellationRequest.status !== 'PENDING') return NextResponse.json({ error: 'Request already resolved' }, { status: 400 });

        if (action === 'REJECTED') {
            const updated = await prisma.invoiceCancellationRequest.update({
                where: { id: requestId },
                data: {
                    status: 'REJECTED',
                    resolverId: admin.id,
                    resolvedAt: new Date()
                }
            });
            return NextResponse.json(updated);
        }

        // Logic for APPROVAL (Execute Cancellation)
        // 1. Mark Request as APPROVED
        // 2. Mark Invoice as CANCELLED
        // 3. Return Items to Stock (Standard cancellation logic)

        const result = await prisma.$transaction(async (tx) => {
            // Update Request
            const updatedRequest = await tx.invoiceCancellationRequest.update({
                where: { id: requestId },
                data: {
                    status: 'APPROVED',
                    resolverId: admin.id,
                    resolvedAt: new Date()
                }
            });

            // Update Invoice Status
            await tx.invoice.update({
                where: { id: cancellationRequest.invoiceId },
                data: { status: 'CANCELLED' }
            });

            // Return items to stock
            const invoiceItems = await tx.invoiceItem.findMany({
                where: { invoiceId: cancellationRequest.invoiceId }
            });

            for (const item of invoiceItems) {
                if (item.productId) {
                    await tx.product.update({
                        where: { id: item.productId },
                        data: { stock: { increment: item.quantity } }
                    });

                    await tx.stockMovement.create({
                        data: {
                            productId: item.productId,
                            type: 'ENTRY',
                            quantity: item.quantity,
                            reason: `Invoice #${cancellationRequest.invoiceId} Cancellation (Approved by Admin)`
                        }
                    });
                }
            }

            return updatedRequest;
        });

        return NextResponse.json(result);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error resolving request' }, { status: 500 });
    }
}
