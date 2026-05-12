
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = parseInt(searchParams.get('month') || '0');
        const year = parseInt(searchParams.get('year') || '0');

        if (!month || !year) {
            return NextResponse.json({ error: 'Month and year required' }, { status: 400 });
        }

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        // Fetch Invoices
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { in: ['PAID', 'SENT', 'CANCELLED'] } // Include Cancelled for sequential continuity? AGT usually requires listing even if cancelled.
            },
            include: {
                client: true,
                items: {
                    include: { product: true, service: true }
                }
            },
            orderBy: { date: 'asc' } // Sequential
        });

        const reportRows = invoices.map(inv => {
            const isCancelled = inv.status === 'CANCELLED';

            if (isCancelled) {
                return {
                    date: inv.date,
                    invoiceNo: inv.invoiceNo || `FT ${inv.id}`,
                    clientName: inv.client?.name || inv.customerName || 'Consumidor Final',
                    clientNif: inv.client?.nif || inv.customerNif || '999999999',
                    totalGross: 0,
                    totalNet: 0,
                    totalTax: 0,
                    totalExempt: 0,
                    status: inv.status,
                    exemptionReason: 'Documento Anulado'
                };
            }

            // Use new IVA fields from database
            const taxableItems = inv.items.filter(item => (item.taxRate || 0) > 0);
            const exemptItems = inv.items.filter(item => (item.taxRate || 0) === 0);

            const totalNet = taxableItems.reduce((sum, item) => sum + (item.total - (item.taxAmount || 0)), 0);
            const totalTax = taxableItems.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
            const totalExempt = exemptItems.reduce((sum, item) => sum + item.total, 0);

            // Determine exemption reason
            let exemptionReason = '-';
            if (totalExempt > 0) {
                const ref = exemptItems[0]?.product || exemptItems[0]?.service;
                exemptionReason = ref?.taxExemptionReason || ref?.taxExemptionCode || 'M02 - Isento';
            }

            return {
                date: inv.date,
                invoiceNo: inv.invoiceNo || `FT ${inv.id}`,
                clientName: inv.client?.name || inv.customerName || 'Consumidor Final',
                clientNif: inv.client?.nif || inv.customerNif || '999999999',
                totalGross: inv.total,
                totalNet: parseFloat(totalNet.toFixed(2)),
                totalTax: parseFloat(totalTax.toFixed(2)),
                totalExempt: parseFloat(totalExempt.toFixed(2)),
                status: inv.status,
                exemptionReason
            };
        });

        return NextResponse.json(reportRows);

    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
