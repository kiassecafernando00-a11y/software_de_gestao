
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const purchase = await prisma.purchase.findUnique({
            where: { id },
            include: {
                supplier: true,
                items: { include: { product: true } }
            }
        });
        if (!purchase) return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
        return NextResponse.json(purchase);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch purchase' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await req.json();

        const result = await prisma.$transaction(async (tx) => {
            const existing = await tx.purchase.findUnique({ where: { id }, include: { items: true } });
            if (!existing) throw new Error('Purchase not found');

            // If Status Changing to RECEIVED
            if (body.status === 'RECEIVED' && existing.status !== 'RECEIVED') {
                for (const item of existing.items) {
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
                                reason: `Recebimento Compra #${existing.reference || id}`
                            }
                        });
                    }
                }
            }

            // Update details
            return await tx.purchase.update({
                where: { id },
                data: {
                    status: body.status,
                    notes: body.notes,
                    paidAmount: body.paidAmount,
                    // Typically we don't allow editing items after creation for simplicity in this MVP
                    // unless status is DRAFT. For now, just status/notes updates.
                }
            });
        });

        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to update' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.$transaction(async (tx) => {
            const existing = await tx.purchase.findUnique({ where: { id }, include: { items: true } });
            if (!existing) throw new Error('Purchase not found');

            // If it was RECEIVED, revert stock
            if (existing.status === 'RECEIVED') {
                for (const item of existing.items) {
                    if (item.productId) {
                        await tx.product.update({
                            where: { id: item.productId },
                            data: { stock: { decrement: item.quantity } } // Revert
                        });
                        await tx.stockMovement.create({
                            data: {
                                productId: item.productId,
                                type: 'ADJUSTMENT', // Correction
                                quantity: -item.quantity,
                                reason: `Cancelamento Compra #${existing.reference || id}`
                            }
                        });
                    }
                }
            }

            await tx.purchase.delete({ where: { id } });
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
