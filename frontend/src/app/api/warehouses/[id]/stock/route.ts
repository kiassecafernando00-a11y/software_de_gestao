import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// PUT /api/warehouses/[id]/stock — Update stock quantity for a product in a warehouse
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: warehouseId } = await params;
        const body = await request.json();
        const { productId, quantity, minQuantity } = body;

        const stock = await prisma.warehouseStock.upsert({
            where: { warehouseId_productId: { warehouseId, productId } },
            update: {
                quantity: parseInt(quantity),
                minQuantity: minQuantity !== undefined ? parseInt(minQuantity) : undefined
            },
            create: {
                warehouseId,
                productId,
                quantity: parseInt(quantity),
                minQuantity: minQuantity !== undefined ? parseInt(minQuantity) : 0
            },
            include: { product: { select: { id: true, name: true, code: true } } }
        });

        return NextResponse.json(stock);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar stock do armazém' }, { status: 500 });
    }
}

// GET /api/warehouses/[id]/stock — Get stock for a warehouse
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: warehouseId } = await params;
        const stocks = await prisma.warehouseStock.findMany({
            where: { warehouseId },
            include: { product: { select: { id: true, name: true, code: true, category: true, price: true } } },
            orderBy: { product: { name: 'asc' } }
        });
        return NextResponse.json(stocks);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar stock do armazém' }, { status: 500 });
    }
}
