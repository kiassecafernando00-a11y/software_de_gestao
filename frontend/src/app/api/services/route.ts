import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const services = await prisma.service.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(services);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching services' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Auto-generate code if not provided
        let code = body.code;
        if (!code) {
            const count = await prisma.service.count();
            code = `SERV-${(count + 1).toString().padStart(4, '0')}`;

            // Ensure uniqueness (simple retry logic could be added here, but count+1 is a decent start)
            const exists = await prisma.service.findUnique({ where: { code } });
            if (exists) {
                code = `SERV-${(count + 2).toString().padStart(4, '0')}`;
            }
        }

        const service = await prisma.service.create({
            data: {
                name: body.name,
                code: code,
                description: body.description,
                price: parseFloat(body.price),
                costPrice: body.costPrice ? parseFloat(body.costPrice) : null,
                category: body.category || 'Geral',
                taxRate: body.taxRate ? parseFloat(body.taxRate) : null,
                taxExemptionCode: body.taxExemptionCode || null,
            },
        });
        return NextResponse.json(service);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error creating service' }, { status: 500 });
    }
}
