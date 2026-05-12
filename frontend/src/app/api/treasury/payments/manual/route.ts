import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const data = await request.json();
        const { type, amount, category, description, bankAccountId, paymentMethod } = data;

        // Basic validation
        if (!type || !amount || !category || !description || !bankAccountId || !paymentMethod) {
            return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 });
        }

        if (amount <= 0) {
            return NextResponse.json({ error: 'O valor deve ser superior a zero.' }, { status: 400 });
        }

        const bankAccount = await prisma.bankAccount.findUnique({
            where: { id: bankAccountId }
        });

        if (!bankAccount) {
            return NextResponse.json({ error: 'Conta bancária selecionada é inválida' }, { status: 404 });
        }

        // Se for SAÍDA e não houver saldo suficiente
        if (type === 'EXPENSE' && bankAccount.balance < amount) {
            return NextResponse.json({ error: 'Saldo insuficiente na conta selecionada.' }, { status: 400 });
        }

        // Process Manual/Diverse Payment (Atomic Transaction)
        const result = await prisma.$transaction(async (tx: any) => {

            // 1. Create the Transaction record
            const transactionRecord = await tx.transaction.create({
                data: {
                    type: type, // 'INCOME' or 'EXPENSE'
                    amount: Number(amount),
                    category: category,
                    description: description,
                    paymentMethod: paymentMethod,
                    status: 'COMPLETED',
                    bankAccountId: bankAccountId,
                    date: new Date()
                }
            });

            // 2. Adjust Bank Account Balance appropriately
            await tx.bankAccount.update({
                where: { id: bankAccountId },
                data: {
                    balance: type === 'INCOME'
                        ? { increment: Number(amount) }
                        : { decrement: Number(amount) }
                }
            });

            return transactionRecord;
        });

        return NextResponse.json({
            success: true,
            message: `Lançamento de ${type === 'INCOME' ? 'Receita' : 'Despesa'} registado com sucesso.`,
            transaction: result
        });

    } catch (error: any) {
        console.error('Error processing manual payment:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
