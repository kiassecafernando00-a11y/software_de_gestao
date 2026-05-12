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
        const { entityCode, reference, amount, description, bankAccountId } = data;

        // Basic validation
        if (!entityCode || !reference || !amount || !description || !bankAccountId) {
            return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 });
        }
        if (amount <= 0) {
            return NextResponse.json({ error: 'O valor do pagamento deve ser superior a zero.' }, { status: 400 });
        }

        const bankAccount = await prisma.bankAccount.findUnique({
            where: { id: bankAccountId }
        });

        if (!bankAccount) {
            return NextResponse.json({ error: 'Conta de Origem inválida' }, { status: 404 });
        }

        if (bankAccount.balance < amount) {
            return NextResponse.json({ error: 'Saldo insuficiente na conta selecionada.' }, { status: 400 });
        }

        // Process Reference Payment (Atomic Transaction)
        const result = await prisma.$transaction(async (tx: any) => {

            // 1. Create the Transaction record
            const paymentTransaction = await tx.transaction.create({
                data: {
                    type: 'EXPENSE', // It's a money outflow
                    amount: Number(amount),
                    category: 'IMPOSTOS_E_TAXAS',
                    description: `${description} | Ent: ${entityCode} / Ref: ${reference}`,
                    paymentMethod: 'MULTICAIXA', // Reference payments are usually Multicaixa/Homebanking
                    status: 'COMPLETED',
                    bankAccountId: bankAccountId,
                    date: new Date()
                }
            });

            // 2. Deduct from Bank Account
            await tx.bankAccount.update({
                where: { id: bankAccountId },
                data: {
                    balance: { decrement: Number(amount) }
                }
            });

            return paymentTransaction;
        });

        return NextResponse.json({
            success: true,
            message: 'Pagamento por referência processado e registado com sucesso.',
            transaction: result
        });

    } catch (error: any) {
        console.error('Error processing reference payment:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
