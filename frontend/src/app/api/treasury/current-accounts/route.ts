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

        // Fetch Clients with pending invoices
        const clients = await prisma.client.findMany({
            where: {
                invoices: {
                    some: {
                        status: 'DRAFT', // using DRAFT for unpaid/pending or partial, assuming DRAFT is the main unpaid state or maybe PENDING doesn't exist. Let's get both just in case.
                    }
                }
            },
            include: {
                invoices: {
                    where: {
                        status: { in: ['DRAFT', 'PARTIAL'] }
                    },
                    select: {
                        total: true,
                        paidAmount: true
                    }
                }
            }
        });

        // Calculate pending amounts for clients
        const clientsWithBalances = clients.map(client => {
            const pendingInvoices = client.invoices.reduce((acc, inv) => acc + (inv.total - inv.paidAmount), 0);
            return {
                id: client.id,
                name: client.name,
                type: 'CLIENT',
                nif: client.nif,
                phone: client.phone,
                creditLimit: client.creditLimit,
                creditBalance: client.creditBalance,
                pendingAmount: pendingInvoices,
            };
        });

        // Fetch Suppliers with pending expenses (DRAFT/OPEN)
        const suppliers = await prisma.supplier.findMany({
            where: {
                expenses: {
                    some: {
                        status: { in: ['OPEN', 'PARTIAL'] }
                    }
                }
            },
            include: {
                expenses: {
                    where: {
                        status: { in: ['OPEN', 'PARTIAL'] }
                    },
                    select: {
                        amount: true,
                        paidAmount: true
                    }
                }
            }
        });

        // Calculate pending amounts for suppliers
        const suppliersWithBalances = suppliers.map(supplier => {
            const pendingExpenses = supplier.expenses.reduce((acc, exp) => acc + (exp.amount - exp.paidAmount), 0);
            return {
                id: supplier.id,
                name: supplier.name,
                type: 'SUPPLIER',
                nif: supplier.nif,
                phone: supplier.phone,
                pendingAmount: pendingExpenses,
            };
        });

        return NextResponse.json({
            clients: clientsWithBalances,
            suppliers: suppliersWithBalances,
        });

    } catch (error: any) {
        console.error('Error fetching current accounts:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
