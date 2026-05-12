
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await req.json();

        const supplier = await prisma.supplier.update({
            where: { id },
            data: {
                name: body.name,
                nif: body.nif,
                email: body.email,
                phone: body.phone,
                address: body.address,
                website: body.website,
                notes: body.notes
            }
        });
        return NextResponse.json(supplier);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.supplier.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        // Most likely Foreign Key constraint failed
        console.error(error);
        return NextResponse.json({ error: 'Cannot delete supplier with linked records' }, { status: 400 });
    }
}
