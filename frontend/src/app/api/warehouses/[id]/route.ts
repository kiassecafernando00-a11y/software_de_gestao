import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const warehouse = await prisma.warehouse.findUnique({
            where: { id },
            include: {
                stocks: {
                    include: {
                        product: { select: { id: true, name: true, code: true, price: true, category: true } }
                    },
                    orderBy: { product: { name: 'asc' } }
                }
            }
        });
        if (!warehouse) return NextResponse.json({ error: 'Armazém não encontrado' }, { status: 404 });
        return NextResponse.json(warehouse);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar armazém' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();

        if (body.isDefault) {
            await prisma.warehouse.updateMany({
                where: { isDefault: true, NOT: { id } },
                data: { isDefault: false }
            });
        }

        const warehouse = await prisma.warehouse.update({
            where: { id },
            data: {
                name: body.name,
                code: body.code.toUpperCase(),
                location: body.location || null,
                description: body.description || null,
                isDefault: body.isDefault || false,
                isActive: body.isActive !== undefined ? body.isActive : true,
            }
        });
        return NextResponse.json(warehouse);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar armazém' }, { status: 500 });
    }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const hasStock = await prisma.warehouseStock.findFirst({
            where: { warehouseId: id, quantity: { gt: 0 } }
        });
        if (hasStock) {
            return NextResponse.json({ error: 'Não é possível apagar armazém com stock. Transfira o stock primeiro.' }, { status: 400 });
        }
        await prisma.warehouse.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao apagar armazém' }, { status: 500 });
    }
}
