import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/warehouses/transfer — Create a new stock transfer between warehouses
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { fromWarehouseId, toWarehouseId, items, notes, createdBy } = body;

        if (!fromWarehouseId || !toWarehouseId || !items?.length) {
            return NextResponse.json({ error: 'Dados incompletos para transferência' }, { status: 400 });
        }
        if (fromWarehouseId === toWarehouseId) {
            return NextResponse.json({ error: 'Origem e destino devem ser armazéns diferentes' }, { status: 400 });
        }

        // Verify stock availability for each item
        for (const item of items) {
            const stock = await prisma.warehouseStock.findUnique({
                where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId: item.productId } }
            });
            if (!stock || stock.quantity < item.quantity) {
                const product = await prisma.product.findUnique({ where: { id: item.productId }, select: { name: true } });
                return NextResponse.json({
                    error: `Stock insuficiente para "${product?.name}". Disponível: ${stock?.quantity ?? 0}, Solicitado: ${item.quantity}`
                }, { status: 400 });
            }
        }

        // Create transfer + update stock in a transaction
        const transfer = await prisma.$transaction(async (tx) => {
            const t = await tx.warehouseTransfer.create({
                data: {
                    fromWarehouseId,
                    toWarehouseId,
                    status: 'COMPLETED',
                    notes: notes || null,
                    createdBy: createdBy || null,
                    items: {
                        create: items.map((item: any) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                        }))
                    }
                },
                include: { items: { include: { product: true } } }
            });

            // Deduct stock from source warehouse
            for (const item of items) {
                await tx.warehouseStock.upsert({
                    where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId: item.productId } },
                    update: { quantity: { decrement: item.quantity } },
                    create: { warehouseId: fromWarehouseId, productId: item.productId, quantity: -item.quantity }
                });

                // Add stock to destination warehouse
                await tx.warehouseStock.upsert({
                    where: { warehouseId_productId: { warehouseId: toWarehouseId, productId: item.productId } },
                    update: { quantity: { increment: item.quantity } },
                    create: { warehouseId: toWarehouseId, productId: item.productId, quantity: item.quantity }
                });
            }

            return t;
        });

        return NextResponse.json(transfer);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao realizar transferência' }, { status: 500 });
    }
}

// GET /api/warehouses/transfer — List all transfers
export async function GET() {
    try {
        const transfers = await prisma.warehouseTransfer.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                fromWarehouse: { select: { id: true, name: true, code: true } },
                toWarehouse: { select: { id: true, name: true, code: true } },
                items: { include: { product: { select: { id: true, name: true, code: true } } } }
            }
        });
        return NextResponse.json(transfers);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar transferências' }, { status: 500 });
    }
}
