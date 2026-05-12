import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const products = await prisma.product.findMany({
            include: {
                warehouseStocks: {
                    include: { warehouse: true }
                }
            },
            orderBy: { name: 'asc' }
        });
        return NextResponse.json(products);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching products' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Auto-generate code if not provided
        let code = body.code;
        if (!code) {
            const count = await prisma.product.count();
            code = `PROD-${(count + 1).toString().padStart(4, '0')}`;

            const exists = await prisma.product.findUnique({ where: { code } });
            if (exists) {
                code = `PROD-${(count + 2).toString().padStart(4, '0')}`;
            }
        }

        const product = await prisma.product.create({
            data: {
                name: body.name,
                code: code,
                description: body.description,
                price: parseFloat(body.price),
                costPrice: body.costPrice ? parseFloat(body.costPrice) : null,
                stock: parseInt(body.stock),
                minStock: parseInt(body.minStock) || 5,
                category: body.category || 'Geral',
                barcode: body.barcode || null,
                taxRate: body.taxRate ? parseFloat(body.taxRate) : null,
                taxExemptionCode: body.taxExemptionCode || null,
            },
        });

        return NextResponse.json(product);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating product' }, { status: 500 });
    }
}
