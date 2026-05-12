import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { closingBalance, notes } = await request.json();

        if (closingBalance === undefined || closingBalance < 0) {
            return NextResponse.json({ error: 'Saldo de Fecho inválido.' }, { status: 400 });
        }

        const session = await prisma.cashSession.findUnique({
            where: { id: id }
        });

        if (!session) {
            return NextResponse.json({ error: 'Turno de caixa não encontrado.' }, { status: 404 });
        }

        if (session.status === 'CLOSED') {
            return NextResponse.json({ error: 'Este turno já se encontra fechado.' }, { status: 400 });
        }

        // Close session
        const difference = session.calculatedTotal - Number(closingBalance);
        const updatedSession = await prisma.cashSession.update({
            where: { id: id },
            data: {
                status: 'CLOSED',
                endTime: new Date(),
                declaredTotal: Number(closingBalance),
                difference: difference
            }
        });

        return NextResponse.json(updatedSession);

    } catch (error: any) {
        console.error('Error closing cash session:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
