import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');
        const bankAccountId = searchParams.get('bankAccountId');
        const status = searchParams.get('status'); // RECONCILED, PENDING
        const type = searchParams.get('type'); // INCOME, EXPENSE

        const where: any = {};
        if (branchId) where.branchId = branchId;
        if (bankAccountId) where.bankAccountId = bankAccountId;
        if (status === 'RECONCILED') where.isReconciled = true;
        if (status === 'PENDING') where.isReconciled = false;
        if (type) where.type = type;

        const transactions = await prisma.transaction.findMany({
            where,
            include: {
                user: { select: { name: true } },
                bankAccount: { select: { name: true, bankName: true } },
                invoice: { select: { invoiceNo: true, total: true } },
                expense: { select: { description: true, amount: true } }
            },
            orderBy: { date: 'desc' },
            take: 100
        });

        return NextResponse.json(transactions);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao procurar movimentos' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const body = await req.json();
        const { transactionId, bankAccountId, isReconciled } = body;

        if (!transactionId) {
            return NextResponse.json({ error: 'ID da transação obrigatório' }, { status: 400 });
        }

        // Se estivermos a atribuir uma conta e marcar como reconciliado, podemos atualizar o saldo da conta?
        // No momento vamos apenas atualizar o registo
        const transaction = await prisma.transaction.update({
            where: { id: transactionId },
            data: {
                bankAccountId: bankAccountId || undefined,
                isReconciled: isReconciled !== undefined ? isReconciled : undefined
            },
            include: { bankAccount: true }
        });

        // Lógica simples de atualização de saldo se for reconciliado agora
        if (isReconciled && transaction.bankAccountId) {
            const amount = transaction.type === 'INCOME' ? transaction.amount : -transaction.amount;
            await prisma.bankAccount.update({
                where: { id: transaction.bankAccountId },
                data: { balance: { increment: amount } }
            });
        }

        return NextResponse.json(transaction);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Erro ao atualizar movimento' }, { status: 500 });
    }
}
