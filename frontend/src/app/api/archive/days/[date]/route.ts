import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ date: string }> }
) {
    const { date } = await params;
    try {

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const invoices = await prisma.invoice.findMany({
            where: {
                status: 'PAID',
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            include: {
                client: {
                    select: { name: true, nif: true }
                },
                user: {
                    select: { name: true }
                },
                items: true
            },
            orderBy: {
                date: 'desc'
            }
        });

        return NextResponse.json(invoices);
    } catch (error) {
        console.error('Error fetching invoices for date:', error);
        return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }
}
