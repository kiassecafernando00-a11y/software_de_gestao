import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const config = await prisma.systemConfig.findFirst();
        return NextResponse.json(config);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar configurações' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const { taxRate, taxRegistrationNumber } = await req.json();

        const config = await prisma.systemConfig.findFirst();
        if (!config) throw new Error('Configuração não encontrada');

        const updated = await prisma.systemConfig.update({
            where: { id: config.id },
            data: { taxRate, taxRegistrationNumber }
        });

        return NextResponse.json(updated);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
