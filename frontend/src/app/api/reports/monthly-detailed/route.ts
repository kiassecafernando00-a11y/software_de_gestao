import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user as any).role === 'CASHIER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const month = parseInt(searchParams.get('month') || '0');
        const year = parseInt(searchParams.get('year') || '0');

        if (!month || !year) {
            return NextResponse.json({ error: 'Month and year are required' }, { status: 400 });
        }

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999);

        // Bank methods for segregation
        const bankMethods = ['TRANSFER', 'CARD', 'TPA', 'DEPOSITO', 'DEPÓSITO', 'MULTICAIXA', 'MULTCAIXA', 'ONLINE', 'QR', 'STRIPE', 'PAYPAL'];

        // 1. Fetch Income Items (Invoice Items from PAID/RECEIPT/COMPLETED invoices)
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { in: ['PAID', 'RECEIPT', 'COMPLETED', 'FAC_REC'] } 
            },
            include: {
                items: true
            }
        });

        const incomeItems = invoices.flatMap(inv =>
            inv.items.map(item => {
                const isBank = inv.paymentMethod && bankMethods.includes(inv.paymentMethod.toUpperCase());
                return {
                    id: item.id,
                    date: inv.date,
                    type: 'INCOME',
                    description: item.description,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    discount: item.discount,
                    total: item.total,
                    expense: 0,
                    paymentMethod: isBank ? 'BANCO' : 'DINHEIRO'
                };
            })
        );

        // 2. Fetch Expenses (Transactions of type EXPENSE)
        const expenseTransactions = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE',
                status: 'COMPLETED'
            }
        });

        const expenseItems = expenseTransactions.map(tx => ({
            id: tx.id,
            date: tx.date,
            type: 'EXPENSE',
            description: tx.description || tx.category || 'Despesa',
            quantity: 1,
            unitPrice: tx.amount,
            discount: 0,
            total: 0, 
            expense: tx.amount,
            paymentMethod: 'DINHEIRO',
            isBank: false
        }));

        // 3. Combine and Sort
        const combined = [...incomeItems, ...expenseItems].sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        return NextResponse.json(combined, {
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        });

    } catch (error) {
        console.error('Error fetching monthly detailed report:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
