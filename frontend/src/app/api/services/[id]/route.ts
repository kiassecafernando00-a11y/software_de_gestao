import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const updatedService = await prisma.service.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                price: parseFloat(body.price),
                costPrice: body.costPrice ? parseFloat(body.costPrice) : null,
                category: body.category || 'Geral',
                taxRate: body.taxRate ? parseFloat(body.taxRate) : null,
                taxExemptionCode: body.taxExemptionCode || null,
            }
        });

        return NextResponse.json(updatedService);
    } catch (error) {
        console.error('Update Service Error:', error);
        return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.service.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete Service Error:', error);
        return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
    }
}
