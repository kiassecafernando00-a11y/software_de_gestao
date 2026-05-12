import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
    try {
        const clients = await prisma.client.findMany({
            include: {
                group: true,
                paymentTerm: true
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(clients);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching clients' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const client = await prisma.client.create({
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                nif: body.nif,
                address: body.address,
                type: body.type,
                creditLimit: body.creditLimit ? parseFloat(body.creditLimit) : 0,
                clientGroupId: body.clientGroupId || null,
                paymentTermId: body.paymentTermId || null,
            },
        });
        return NextResponse.json(client);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating client' }, { status: 500 });
    }
}
