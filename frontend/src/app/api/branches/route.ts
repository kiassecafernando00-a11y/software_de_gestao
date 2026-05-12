import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const branches = await prisma.branch.findMany({
            orderBy: { name: 'asc' },
            include: {
                manager: { select: { id: true, name: true } },
                _count: {
                    select: {
                        users: true,
                        invoices: true,
                        warehouses: true
                    }
                }
            }
        });
        return NextResponse.json(branches);
    } catch (error) {
        console.error('Error fetching branches:', error);
        return NextResponse.json({ error: 'Erro ao buscar filiais' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.name || !body.code) {
            return NextResponse.json({ error: 'Nome e código são obrigatórios' }, { status: 400 });
        }

        const branch = await prisma.branch.create({
            data: {
                name: body.name,
                code: body.code.toUpperCase(),
                address: body.address || null,
                phone: body.phone || null,
                email: body.email || null,
                nif: body.nif || null,
                managerId: body.managerId || null,
                isActive: body.isActive !== undefined ? body.isActive : true,
            },
            include: { manager: { select: { id: true, name: true } } }
        });

        return NextResponse.json(branch);
    } catch (error: any) {
        console.error('Error creating branch:', error);
        if (error?.code === 'P2002') {
            return NextResponse.json({ error: 'Código de filial já existe' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Erro ao criar filial' }, { status: 500 });
    }
}
