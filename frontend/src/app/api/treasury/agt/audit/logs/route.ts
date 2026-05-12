import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        // Busca as últimas 20 faturas assinadas
        const invoices = await prisma.invoice.findMany({
            where: {
                isSigned: true,
                hash: { not: null }
            },
            select: {
                invoiceNo: true,
                createdAt: true,
                hash: true,
                encryptionVersion: true,
                status: true
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 20
        });

        return NextResponse.json(invoices);
    } catch (error) {
        console.error('Audit Logs Error:', error);
        return NextResponse.json({ error: 'Erro ao buscar logs de auditoria' }, { status: 500 });
    }
}
