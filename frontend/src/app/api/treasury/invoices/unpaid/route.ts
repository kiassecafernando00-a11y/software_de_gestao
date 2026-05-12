import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const unpaidInvoices = await prisma.invoice.findMany({
            where: {
                status: { not: 'CANCELLED' },
                total: { gt: prisma.invoice.fields.paidAmount }
            },
            include: {
                client: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                    }
                }
            },
            orderBy: {
                dueDate: 'asc'
            }
        });

        const normalizedData = unpaidInvoices.map((inv: any) => {
            // Se dueDate for nulo, usamos o createdAt como base ou a data atual
            const dueDate = inv.dueDate ? new Date(inv.dueDate) : (inv.createdAt ? new Date(inv.createdAt) : new Date());
            const isOverdue = dueDate < new Date();
            const daysOverdue = isOverdue
                ? Math.floor((new Date().getTime() - dueDate.getTime()) / (1000 * 3600 * 24))
                : 0;

            let riskLevel = 'LOW';
            if (daysOverdue > 45) riskLevel = 'HIGH';
            else if (daysOverdue > 15) riskLevel = 'MEDIUM';

            return {
                id: inv.id,
                documentRef: inv.invoiceNo || `FT #${inv.id}`,
                clientName: inv.client?.name || inv.customerName || 'Cliente Final / Diversos',
                clientContact: inv.client?.email || inv.client?.phone || inv.customerNif || 'Sem Contacto',
                totalAmount: inv.total,
                paidAmount: inv.paidAmount,
                pendingAmount: inv.total - inv.paidAmount,
                dueDate: dueDate.toISOString(), // Sempre retorna uma data válida
                isOverdue,
                daysOverdue,
                riskLevel
            };
        });

        const pending = normalizedData.filter(i => i.pendingAmount > 0);

        return NextResponse.json(pending);
    } catch (error: any) {
        console.error('Error fetching unpaid invoices:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
