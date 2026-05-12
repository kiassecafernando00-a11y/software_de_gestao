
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

        // Fetch Invoices with Items and Products
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { in: ['PAID', 'SENT'] }, // Only valid invoices
                type: { in: ['INVOICE', 'RECEIPT', 'IsReceipt'] } // Adjust based on your types
            },
            include: {
                items: {
                    include: {
                        product: true,
                        service: true
                    }
                }
            }
        });

        // Initialize Buckets
        const taxSummary = {
            totalLiquidado: 0,
            totalSuportado: 0, // Purchases (TODO if expenses linked)
            baseIncidence: 0,
            items: [] as any[]
        };

        const rateGroups: Record<string, { base: number, tax: number, name: string }> = {};

        // Process Sales (IVA Liquidado)
        invoices.forEach(inv => {
            inv.items.forEach(item => {
                const ref = item.product || item.service;
                // Default to 14% if no exemption, unless strictly defined otherwise
                // Using "Standard" logic: If exemption code exists, rate is 0. Else 14.
                const isExempt = !!ref?.taxExemptionCode;
                const rate = isExempt ? 0 : (ref?.taxRate || 14);

                // Assumption: item.total is GROSS (Inc Tax) or NET?
                // Usually in simple systems, price is final. 
                // Let's assume item.total is the Base + Tax? Or just Base?
                // To be safe and show *some* tax:
                // Case A: Price is Exclusive -> Tax = Total * 0.14
                // Case B: Price is Inclusive -> Tax = Total - (Total / 1.14)
                // Given "Software de Gestao de Lojas", likely Inclusive (Retail).

                let base = 0;
                let tax = 0;

                if (rate > 0) {
                    // Assume Inclusive for calculation
                    base = item.total / (1 + (rate / 100));
                    tax = item.total - base;
                } else {
                    base = item.total;
                    tax = 0;
                }

                taxSummary.totalLiquidado += tax;
                taxSummary.baseIncidence += base;

                const key = isExempt ? `Isento (${ref?.taxExemptionCode || 'M00'})` : `Taxa Normal (${rate}%)`;

                if (!rateGroups[key]) rateGroups[key] = { base: 0, tax: 0, name: key };
                rateGroups[key].base += base;
                rateGroups[key].tax += tax;
            });
        });

        return NextResponse.json({
            summary: taxSummary,
            breakdown: Object.values(rateGroups)
        });

    } catch (error) {
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
