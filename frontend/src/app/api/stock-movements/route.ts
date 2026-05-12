import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const movements = await prisma.stockMovement.findMany({
            include: {
                product: true
            },
            orderBy: { createdAt: 'desc' },
            take: 50 // Latest 50 records
        });
        return NextResponse.json(movements);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching movements' }, { status: 500 });
    }
}
