import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { productId, type, quantity, reason } = body;

        // Validation
        if (!productId || !type || !quantity || quantity <= 0) {
            return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
        }

        if (!['ENTRY', 'EXIT', 'ADJUSTMENT'].includes(type)) {
            return NextResponse.json({ error: 'Tipo de movimento inválido' }, { status: 400 });
        }

        // Execute in Transaction
        const result = await prisma.$transaction(async (tx) => {
            // 1. Get current product
            const product = await tx.product.findUnique({ where: { id: productId } });
            if (!product) throw new Error('Produto não encontrado');

            // 2. Calculate new stock
            let newStock = product.stock;
            if (type === 'ENTRY') {
                newStock += quantity;
            } else if (type === 'EXIT') {
                newStock -= quantity;
            } else if (type === 'ADJUSTMENT') {
                // If it's a direct adjustment (e.g. counting), we might handle it differently, 
                // but usually the UI calculates the diff and sends ENTRY or EXIT.
                // If we assume 'quantity' here is the DELTA:
                // Let's assume the UI sends the actual quantity to ADD or REMOVE unless stated otherwise.
                // For 'ADJUSTMENT', let's treat quantity as the NEW TOTAL absolute value (Audit count)?
                // OR let's keep it simple: ENTRY (+) and EXIT (-).
                // Let's stick to ENTRY/EXIT meaning delta. 
                // If type is ADJUSTMENT, let's assume it means "Correction" (+/-) but usually passed as signed int?
                // To keep it safe, let's treat quantity as always positive delta, and type determines sign.
                // If the user meant "Set to X", the UI should calc delta.

                // For specific "Correction" logic where we might want to just set the value:
                // Let's allow 'CORRECTION' type maybe?
                // For now, let's treat ADJUSTMENT as a "generic change" where quantity is delta?
                // Actually, let's just use ENTRY/EXIT.
                // If type is ADJUSTMENT, we need to know if it's + or -.

                // Better approach:
                // The API expects: type (ENTRY/EXIT), quantity (positive integer).
                // If type is ADJUSTMENT, we default to EXIT if we don't know?
                // Let's enforce the UI to send ENTRY or EXIT.
                // But for "Quebra" (Breakage), it's an EXIT.
            }

            // Simple Logic:
            const change = type === 'ENTRY' ? quantity : -quantity;
            newStock = product.stock + change;

            // 3. Update Product
            await tx.product.update({
                where: { id: productId },
                data: { stock: newStock }
            });

            // 4. Create Movement Record
            const movement = await tx.stockMovement.create({
                data: {
                    productId: productId,
                    type: type, // ENTRY, EXIT
                    quantity: quantity,
                    reason: reason || 'Ajuste Manual',
                }
            });

            return movement;
        });

        // Log Audit
        await logAudit(
            'UPDATE',
            'STOCK',
            `Ajuste de Estoque (${type}): ${quantity} item(s) - ${reason}`,
            productId,
            session.user.id
        );

        return NextResponse.json(result);

    } catch (error: any) {
        console.error("Stock Adjust Error:", error);
        return NextResponse.json({ error: error.message || 'Erro ao ajustar estoque' }, { status: 500 });
    }
}
