import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const groupId = searchParams.get('groupId');

        if (!groupId) {
            return NextResponse.json({ error: 'groupId é obrigatório' }, { status: 400 });
        }

        const prices = await prisma.priceList.findMany({
            where: { clientGroupId: groupId },
            include: {
                product: { select: { id: true, name: true, price: true, code: true } },
                service: { select: { id: true, name: true, price: true, code: true } }
            }
        });

        return NextResponse.json(prices);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao procurar tabela de preços' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await req.json();
        const { clientGroupId, productId, serviceId, price } = body;

        if (!clientGroupId || (!productId && !serviceId) || isNaN(price)) {
            return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
        }

        const data: any = {
            clientGroupId,
            price: parseFloat(price)
        };

        if (productId) data.productId = productId;
        else data.serviceId = serviceId;

        const priceEntry = await prisma.priceList.upsert({
            where: {
                clientGroupId_productId: productId ? { clientGroupId, productId } : undefined,
                clientGroupId_serviceId: serviceId ? { clientGroupId, serviceId } : undefined
            },
            update: { price: parseFloat(price) },
            create: data
        });

        return NextResponse.json(priceEntry);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao salvar preço de tabela' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'id é obrigatório' }, { status: 400 });
        }

        await prisma.priceList.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao eliminar preço de tabela' }, { status: 500 });
    }
}
