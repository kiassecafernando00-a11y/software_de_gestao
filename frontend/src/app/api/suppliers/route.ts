
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        const suppliers = await prisma.supplier.findMany({
            orderBy: { name: 'asc' }
        });
        return NextResponse.json(suppliers);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Basic Validation
        if (!body.name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

        const supplier = await prisma.supplier.create({
            data: {
                name: body.name,
                nif: body.nif || null,
                email: body.email || null,
                phone: body.phone || null,
                address: body.address || null,
                website: body.website || null,
                notes: body.notes || null,
            }
        });
        return NextResponse.json(supplier);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
    }
}
