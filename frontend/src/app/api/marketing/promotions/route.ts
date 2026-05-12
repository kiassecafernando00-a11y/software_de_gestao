
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET(request: Request) {
    try {
        const promos = await prisma.promotion.findMany({
            include: { product: true },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(promos);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar promoções' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const body = await request.json();
        const {
            name,
            description,
            discountPct,
            startDate,
            endDate,
            productId,
            isActive
        } = body;

        const promotion = await prisma.promotion.create({
            data: {
                name,
                description,
                discountPct: parseFloat(discountPct),
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                productId,
                isActive: isActive !== undefined ? isActive : true,
                branchId: user.branchId
            }
        });

        await logAudit(
            'CREATE',
            'PROMOTION',
            `Promoção ${name} criada com ${discountPct}% de desconto`,
            promotion.id,
            user.id
        );

        return NextResponse.json(promotion);
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Erro ao criar promoção' }, { status: 500 });
    }
}
