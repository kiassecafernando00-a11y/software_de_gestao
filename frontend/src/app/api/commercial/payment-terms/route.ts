import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const terms = await prisma.paymentTerm.findMany({
            orderBy: { days: 'asc' }
        });
        return NextResponse.json(terms);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao procurar condições de pagamento' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await req.json();
        const { name, days, description } = body;

        if (!name || isNaN(days)) {
            return NextResponse.json({ error: 'Nome e dias são obrigatórios' }, { status: 400 });
        }

        const term = await prisma.paymentTerm.create({
            data: {
                name,
                days: parseInt(days),
                description,
                isActive: true
            }
        });

        return NextResponse.json(term);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao criar condição de pagamento' }, { status: 500 });
    }
}
