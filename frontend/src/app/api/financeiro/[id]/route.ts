import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    try {
        const session = await getServerSession(authOptions);
        // Basic RBAC/Auth check
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { status, description, category } = body;
        const transactionId = id;

        // Verify transaction exists
        const transaction = await prisma.transaction.findUnique({
            where: { id: transactionId }
        });

        if (!transaction) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        // Prevent modification of Invoice-generated transactions (except via Invoice API)
        // Ensure that we only modify MANUAL or ADJUSTMENT origins directly here if needed, 
        // OR allow admins to override. For now, let's allow it but be cautious.
        // Ideally, Invoice transactions should be cancelled via Invoice cancellation.
        if (transaction.origin === 'INVOICE' && status === 'CANCELLED') {
            return NextResponse.json({
                error: 'Não é possível cancelar transação de Fatura aqui. Anule a Fatura correspondente.'
            }, { status: 400 });
        }

        const updatedTransaction = await prisma.transaction.update({
            where: { id: transactionId },
            data: {
                status: status !== undefined ? status : transaction.status,
                description: description !== undefined ? description : transaction.description,
                category: category !== undefined ? category : transaction.category,
            }
        });

        return NextResponse.json(updatedTransaction);

    } catch (error) {
        console.error("Error updating transaction:", error);
        return NextResponse.json({ error: 'Error updating transaction' }, { status: 500 });
    }
}
