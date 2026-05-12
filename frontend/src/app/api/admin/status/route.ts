import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        // Health check básico: Consegue contar usuários?
        await prisma.user.count();

        return NextResponse.json({
            status: 'ONLINE',
            message: 'Sistema operacional e estável'
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            status: 'ERROR',
            message: 'Falha na comunicação com a base de dados'
        }, { status: 500 });
    }
}
