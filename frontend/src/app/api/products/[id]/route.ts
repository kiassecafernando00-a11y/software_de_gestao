import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const newStock = parseInt(body.stock);

        // 1. Get current stock
        const currentProduct = await prisma.product.findUnique({
            where: { id }
        });

        if (!currentProduct) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        const oldStock = currentProduct.stock;
        const difference = newStock - oldStock;

        // 2. Update Product
        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                price: parseFloat(body.price),
                costPrice: body.costPrice ? parseFloat(body.costPrice) : undefined,
                stock: newStock,
                minStock: parseInt(body.minStock),
                category: body.category,
                taxRate: body.taxRate ? parseFloat(body.taxRate) : null,
                taxExemptionCode: body.taxExemptionCode || null,
            }
        });

        // 3. Log Movement if stock changed (Temporarily disabled due to Prisma Client lock)
        /* 
        if (difference !== 0) {
            await prisma.stockMovement.create({
                data: {
                    productId: id,
                    type: difference > 0 ? 'ENTRY' : 'ADJUSTMENT', // Negative adjustment implies loss or correction
                    quantity: Math.abs(difference),
                    reason: difference > 0 ? 'Ajuste Manual (Entrada)' : 'Ajuste Manual (Correção/Saída)'
                }
            });
        }
        */

        return NextResponse.json(updatedProduct);

    } catch (error) {
        console.error('Update Product Error:', error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Optional: Check if used in invoices/work orders before deleting?
        // For now, standard delete. Prisma might throw if foreign keys exist and no cascade.
        await prisma.product.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Product Error:', error);
        return NextResponse.json({ error: 'Failed to delete product. It might be in use.' }, { status: 500 });
    }
}
