import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const id = params.id;

        const client = await prisma.client.findUnique({
            where: { id },
            include: {
                invoices: {
                    orderBy: { date: 'desc' },
                    take: 50
                },
                workOrders: {
                    orderBy: { createdAt: 'desc' },
                    take: 20
                }
            }
        });

        if (!client) {
            return NextResponse.json({ error: 'Client not found' }, { status: 404 });
        }

        // 1. Accurate Total Spent (LTV) - Sum of total for PAID invoices
        const ltvAgg = await prisma.invoice.aggregate({
            where: {
                clientId: id,
                status: 'PAID'
            },
            _sum: {
                total: true
            }
        });
        const totalSpent = ltvAgg._sum.total || 0;

        // 2. Outstanding Debt - Sum of (total - paidAmount) for active invoices
        // Fetching records to compute in memory to avoid TS aggregate issues
        const activeInvoices = await prisma.invoice.findMany({
            where: {
                clientId: id,
                status: { not: 'CANCELLED' }
            }
        });

        const outstandingDebt = activeInvoices.reduce((acc, inv: any) => {
            const debt = (inv.total || 0) - (inv.paidAmount || 0);
            return acc + Math.max(0, debt);
        }, 0);

        // 3. Transactions (Payment History)
        const transactions = await prisma.transaction.findMany({
            where: {
                invoice: { clientId: id }
            },
            orderBy: { date: 'desc' },
            take: 50,
            include: {
                invoice: true // Fetch full invoice object to avoid select type errors
            }
        });

        return NextResponse.json({
            ...client,
            totalSpent,
            outstandingDebt,
            transactions
        });

    } catch (error) {
        console.error('Client Details API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch client details' }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params; // Next.js 15+ await params
    const id = params.id;

    try {
        const body = await request.json();

        // --- AGT VALIDATION: IMMUTABILITY OF FISCAL ENTITIES ---
        // Requirement: Do not allow changing Name or NIF if client has issued documents (signed).
        if (body.name || body.nif) {
            const hasSignedDocs = await prisma.invoice.count({
                where: {
                    clientId: id,
                    isSigned: true
                }
            });

            if (hasSignedDocs > 0) {
                // Fetch current values to compare
                const currentClient = await prisma.client.findUnique({ where: { id } });

                // If trying to change Name or NIF
                if (
                    (body.name && body.name !== currentClient?.name) ||
                    (body.nif && body.nif !== currentClient?.nif)
                ) {
                    return NextResponse.json(
                        { error: 'Proibido: Não é permitido alterar Nome ou NIF de clientes com documentos fiscais já emitidos (Requisito AGT).' },
                        { status: 403 }
                    );
                }
            }
        }

        const updatedClient = await prisma.client.update({
            where: { id },
            data: body
        });

        return NextResponse.json(updatedClient);

    } catch (error) {
        return NextResponse.json({ error: 'Failed to update client' }, { status: 500 });
    }
}
