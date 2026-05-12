import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const warehouses = await prisma.warehouse.findMany({
            orderBy: { name: 'asc' },
            include: {
                stocks: {
                    include: { product: { select: { id: true, name: true, code: true } } }
                },
                _count: { select: { stocks: true } }
            }
        });
        return NextResponse.json(warehouses);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao buscar armazéns' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Ensure only one default warehouse
        if (body.isDefault) {
            await prisma.warehouse.updateMany({
                where: { isDefault: true },
                data: { isDefault: false }
            });
        }

        const warehouse = await prisma.warehouse.create({
            data: {
                name: body.name,
                code: body.code.toUpperCase(),
                location: body.location || null,
                description: body.description || null,
                isDefault: body.isDefault || false,
            }
        });

        return NextResponse.json(warehouse);
    } catch (error: any) {
        if (error?.code === 'P2002') {
            return NextResponse.json({ error: 'Código de armazém já existe' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Erro ao criar armazém' }, { status: 500 });
    }
}
