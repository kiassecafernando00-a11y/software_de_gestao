import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        // 1. IVA Liquidado (Mês Corrente)
        const startOfMonth = new Date(currentYear, currentMonth, 1);
        const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

        const currentInvoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startOfMonth, lte: endOfMonth },
                status: { not: 'CANCELLED' }
            },
            select: { taxAmount: true, total: true }
        });

        const ivaTotal = currentInvoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0);
        const turnoverTotal = currentInvoices.reduce((sum, inv) => sum + inv.total, 0);

        // 2. Retenção na Fonte (6.5% sobre serviços em faturas pagas)
        // Buscamos itens de faturas que são serviços
        const serviceItems = await prisma.invoiceItem.findMany({
            where: {
                invoice: {
                    date: { gte: startOfMonth, lte: endOfMonth },
                    status: { not: 'CANCELLED' }
                },
                serviceId: { not: null }
            },
            select: { total: true }
        });

        const totalServices = serviceItems.reduce((sum, item) => sum + item.total, 0);
        const retentionTotal = totalServices * 0.065;

        // 3. Imposto de Selo (Estimado 1% sobre faturamento total se não houver IVA)
        // Simplificação: 1% sobre o total bruto para demonstração real
        const stampDutyTotal = turnoverTotal * 0.01;

        // 4. Histórico (Últimos 6 meses)
        const history = [];
        for (let i = 0; i < 6; i++) {
            const hDate = new Date(currentYear, currentMonth - i, 1);
            const hStart = new Date(hDate.getFullYear(), hDate.getMonth(), 1);
            const hEnd = new Date(hDate.getFullYear(), hDate.getMonth() + 1, 0, 23, 59, 59);

            const hInvoices = await prisma.invoice.findMany({
                where: {
                    date: { gte: hStart, lte: hEnd },
                    status: { not: 'CANCELLED' }
                },
                select: { taxAmount: true, total: true }
            });

            const hIva = hInvoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0);
            const hBase = hInvoices.reduce((sum, inv) => sum + (inv.total - (inv.taxAmount || 0)), 0);

            history.push({
                period: hDate.toLocaleString('pt-AO', { month: 'long', year: 'numeric' }),
                type: 'IVA Mensal',
                taxBase: hBase,
                taxAmount: hIva,
                status: i === 0 ? 'EM ABERTO' : 'LIQUIDADO'
            });
        }

        // 5. Comparação com mês anterior (para as setas de tendência)
        const prevMonthStart = new Date(currentYear, currentMonth - 1, 1);
        const prevMonthEnd = new Date(currentYear, currentMonth, 0, 23, 59, 59);
        const prevInvoices = await prisma.invoice.findMany({
            where: {
                date: { gte: prevMonthStart, lte: prevMonthEnd },
                status: { not: 'CANCELLED' }
            },
            select: { taxAmount: true }
        });
        const prevIva = prevInvoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0);
        const ivaTrend = prevIva === 0 ? 0 : ((ivaTotal - prevIva) / prevIva) * 100;

        return NextResponse.json({
            iva: {
                current: ivaTotal,
                trend: ivaTrend
            },
            retention: {
                current: retentionTotal,
                trend: 0 // Simplificado
            },
            stampDuty: {
                current: stampDutyTotal
            },
            history
        });

    } catch (error: any) {
        console.error('Tax Report Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
