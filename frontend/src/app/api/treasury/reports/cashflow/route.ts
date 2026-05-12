import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type') || 'ALL'; // IN, OUT, ALL
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const whereClause: any = {};
        if (type === 'IN') {
            whereClause.amount = { gt: 0 };
            whereClause.type = { in: ['INCOME', 'SALE'] };
        } else if (type === 'OUT') {
            whereClause.amount = { gt: 0 };
            whereClause.type = { in: ['EXPENSE', 'PURCHASE'] };
        }

        if (startDate && endDate) {
            whereClause.date = {
                gte: new Date(startDate),
                lte: new Date(endDate)
            };
        }

        // Transactions are the core of cashflow in the system
        const transactions = await prisma.transaction.findMany({
            where: whereClause,
            include: {
                bankAccount: { select: { name: true } },
                session: { select: { user: { select: { name: true } } } },
                invoice: {
                    select: {
                        invoiceNo: true,
                        client: { select: { name: true } }
                    }
                },
                expense: {
                    select: {
                        supplier: { select: { name: true } }
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });

        // Normalize data for frontend
        const normalizedData = transactions.map((t: any) => {
            const isEntry = t.type === 'INCOME' || t.type === 'SALE';

            // Try to figure out entity name
            let entityName = 'Diversos';
            if (t.expense?.supplier?.name) {
                entityName = t.expense.supplier.name;
            } else if (t.invoice?.client?.name) {
                entityName = t.invoice.client.name;
            } else if (t.invoice?.invoiceNo) {
                entityName = `Fatura ${t.invoice.invoiceNo}`;
            } else if (t.session?.user?.name) {
                entityName = `Turno: ${t.session.user.name}`;
            }

            return {
                id: t.id,
                date: t.date,
                description: t.description || (isEntry ? 'Recebimento' : 'Pagamento'),
                category: t.category,
                entity: entityName,
                method: t.paymentMethod,
                bankAccount: t.bankAccount?.name || 'Caixa Físico',
                amount: t.amount,
                isEntry: isEntry
            };
        });

        return NextResponse.json(normalizedData);
    } catch (error: any) {
        console.error('Error fetching cashflow report:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
