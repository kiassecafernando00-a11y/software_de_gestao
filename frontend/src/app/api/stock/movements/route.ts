import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');

        const where: any = {};
        if (productId) {
            where.productId = productId;
        }

        const movements = await prisma.stockMovement.findMany({
            where,
            include: {
                product: {
                    select: { name: true, code: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 200 // Limit to last 200 for performance
        });

        return NextResponse.json(movements);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching movements' }, { status: 500 });
    }
}
