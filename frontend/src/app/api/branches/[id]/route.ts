import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const branch = await prisma.branch.findUnique({
            where: { id },
            include: {
                manager: { select: { id: true, name: true } },
                users: { select: { id: true, name: true, role: true } },
                _count: { select: { invoices: true, sessions: true, warehouses: true } }
            }
        });

        if (!branch) {
            return NextResponse.json({ error: 'Filial não encontrada' }, { status: 404 });
        }

        return NextResponse.json(branch);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar filial' }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();

        const branch = await prisma.branch.update({
            where: { id },
            data: {
                name: body.name,
                code: body.code.toUpperCase(),
                address: body.address || null,
                phone: body.phone || null,
                email: body.email || null,
                nif: body.nif || null,
                managerId: body.managerId || null,
                isActive: body.isActive !== undefined ? body.isActive : true,
            }
        });

        return NextResponse.json(branch);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar filial' }, { status: 500 });
    }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        // Check for dependencies before deleting
        const count = await prisma.invoice.count({ where: { branchId: id } });
        if (count > 0) {
            return NextResponse.json({ error: 'Não é possível eliminar filial com facturas registadas.' }, { status: 400 });
        }

        // Dissociate users before deleting? Or just prevent?
        const userCount = await prisma.user.count({ where: { branchId: id } });
        if (userCount > 0) {
            return NextResponse.json({ error: 'Existem utilizadores vinculados a esta filial. Remova-os primeiro.' }, { status: 400 });
        }

        await prisma.branch.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao eliminar filial' }, { status: 500 });
    }
}
