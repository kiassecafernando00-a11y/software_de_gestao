import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';


export async function GET() {
    try {
        const orders = await prisma.workOrder.findMany({
            include: {
                client: true,
                items: true
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(orders);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching work orders' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { clientId, description, priority, deadline, items } = body;

        const workOrder = await prisma.workOrder.create({
            data: {
                clientId,
                description,
                priority,
                deadline: deadline ? new Date(deadline) : null,
                status: 'PENDING',
                items: {
                    create: items.map((item: any) => ({
                        description: item.description,
                        quantity: item.quantity,
                    }))
                }
            },
            include: { items: true }
        });

        return NextResponse.json(workOrder);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error creating work order' }, { status: 500 });
    }
}
