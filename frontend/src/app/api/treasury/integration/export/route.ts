import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        if (!startDate || !endDate) {
            return NextResponse.json({ error: 'Datas são obrigatórias' }, { status: 400 });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59);

        // 1. Buscar Faturas Reais
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: start, lte: end },
                status: { not: 'CANCELLED' }
            },
            include: {
                items: true,
                client: true
            }
        });

        // 2. Buscar Transações de Caixa/Banco
        const transactions = await prisma.transaction.findMany({
            where: {
                date: { gte: start, lte: end },
                status: 'COMPLETED'
            },
            include: {
                session: { select: { user: { select: { name: true } } } },
                invoice: {
                    select: {
                        invoiceNo: true,
                        client: { select: { name: true } }
                    }
                },
            }
        });

        // 3. Estruturar JSON para Exportação (Padrão Ponte Digital)
        const exportData = {
            metadata: {
                version: "2.0",
                exportedAt: new Date().toISOString(),
                period: { start: startDate, end: endDate },
                system: "MUNDO CRIAT - Gestão Profissional"
            },
            financial_summaries: {
                total_invoiced: invoices.reduce((sum, inv) => sum + inv.total, 0),
                total_tax: invoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0),
                total_transactions: transactions.reduce((sum, t) => sum + t.amount, 0)
            },
            records: {
                sales: invoices.map(inv => ({
                    number: inv.invoiceNo,
                    date: inv.date,
                    customer: inv.client?.name || "Consumidor Final",
                    net_amount: inv.total - (inv.taxAmount || 0),
                    tax_amount: inv.taxAmount || 0,
                    total: inv.total,
                    items: inv.items.map(item => ({
                        description: item.description,
                        qty: item.quantity,
                        unitPrice: item.unitPrice,
                        tax_rate: item.taxRate
                    }))
                })),
                movements: transactions.map(t => {
                    let entityName = 'N/A';
                    const description = t.description || '';
                    if (description.includes('Pagamento de Fatura')) {
                        const match = description.match(/Fatura #(\d+)/);
                        if (match && match[1]) {
                            entityName = `Fatura: ${match[1]}`;
                        }
                    } else if (t.session?.user?.name) {
                        entityName = `Turno: ${t.session.user.name}`;
                    } else if (t.invoice?.invoiceNo) {
                        entityName = `Fatura: ${t.invoice.invoiceNo}`;
                    } else if (t.invoice?.client?.name) {
                        entityName = `Cliente: ${t.invoice.client.name}`;
                    }

                    return {
                        id: t.id,
                        date: t.date,
                        description: description,
                        amount: t.amount,
                        entity: entityName,
                        category: t.category
                    };
                })
            }
        };

        return NextResponse.json(exportData);

    } catch (error: any) {
        console.error('Export Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
