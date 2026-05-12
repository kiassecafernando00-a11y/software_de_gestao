import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        // Contagem de colaboradores ativos
        // fits a regra do sistema: isEmployee: true
        const activeEmployees = await prisma.user.count({
            where: {
                isEmployee: true,
                status: 'APPROVED'
            }
        });

        return NextResponse.json({
            activeCount: activeEmployees || 0
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao buscar estatísticas de RH' }, { status: 500 });
    }
}
