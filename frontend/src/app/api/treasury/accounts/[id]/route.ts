import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const account = await prisma.bankAccount.findUnique({
            where: { id: id },
            include: { branch: true }
        });

        if (!account) return NextResponse.json({ error: 'Conta não encontrada' }, { status: 404 });

        return NextResponse.json(account);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar conta' }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const body = await request.json();

        const account = await prisma.bankAccount.update({
            where: { id: id },
            data: {
                name: body.name,
                bankName: body.bankName,
                iban: body.iban,
                accountNumber: body.accountNumber,
                balance: body.balance,
                currency: body.currency,
                type: body.type,
                branchId: body.branchId || null,
                isActive: body.isActive
            }
        });

        return NextResponse.json(account);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao atualizar conta' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        // Verificar se existem transações associadas
        const account = await prisma.bankAccount.findUnique({
            where: { id: id },
            include: {
                _count: {
                    select: { transactions: true }
                }
            }
        });

        if (!account) return NextResponse.json({ error: 'Conta não encontrada' }, { status: 404 });

        if (account._count.transactions > 0) {
            return NextResponse.json({
                error: 'Não é possível excluir uma conta com transações vinculadas. Desative-a em vez disso.'
            }, { status: 400 });
        }

        await prisma.bankAccount.delete({
            where: { id: id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao excluir conta' }, { status: 500 });
    }
}
