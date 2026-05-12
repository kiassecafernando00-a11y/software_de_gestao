import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const DEFAULT_PGCA = [
    // Asset Accounts (1-4)
    { code: '1', name: 'Meios Monetários', type: 'ASSET' },
    { code: '1.1', name: 'Caixa', type: 'ASSET' },
    { code: '1.2', name: 'Depósitos à Ordem', type: 'ASSET' },
    { code: '2', name: 'Existências', type: 'ASSET' },
    { code: '2.1', name: 'Mercadorias', type: 'ASSET' },
    { code: '3', name: 'Terceiros', type: 'ASSET' }, // Can be multi-type but simplified
    { code: '4', name: 'Imobilizações', type: 'ASSET' },

    // Equity (5)
    { code: '5', name: 'Capital e Reservas', type: 'EQUITY' },

    // Revenue (6)
    { code: '6', name: 'Proveitos e Ganhos', type: 'REVENUE' },
    { code: '6.1', name: 'Vendas', type: 'REVENUE' },
    { code: '6.2', name: 'Prestação de Serviços', type: 'REVENUE' },

    // Expenses (7)
    { code: '7', name: 'Custos e Perdas', type: 'EXPENSE' },
    { code: '7.1', name: 'Custo das Mercadorias Vendidas', type: 'EXPENSE' },
    { code: '7.2', name: 'Gastos com Pessoal', type: 'EXPENSE' },
    { code: '7.3', name: 'Fornecimento e Serviços de Terceiros', type: 'EXPENSE' },
    { code: '7.5', name: 'Impostos', type: 'EXPENSE' },

    // Results (8)
    { code: '8', name: 'Resultados', type: 'EQUITY' }
];

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');

        let accounts = await prisma.chartOfAccount.findMany({
            where: {
                OR: [
                    { branchId: branchId || undefined },
                    { branchId: null }
                ],
                isActive: true
            },
            orderBy: { code: 'asc' },
            include: { children: true }
        });

        // Auto-seed if empty
        if (accounts.length === 0) {
            await prisma.chartOfAccount.createMany({
                data: DEFAULT_PGCA.map(acc => ({
                    ...acc,
                    branchId: null // Global
                }))
            });

            accounts = await prisma.chartOfAccount.findMany({
                where: { isActive: true },
                orderBy: { code: 'asc' },
                include: { children: true }
            });
        }

        return NextResponse.json(accounts);
    } catch (error) {
        console.error('Accounting Chart GET Error:', error);
        return NextResponse.json({ error: 'Erro ao carregar plano de contas' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const body = await req.json();
        const { code, name, type, parentId, branchId, description } = body;

        const account = await prisma.chartOfAccount.create({
            data: {
                code,
                name,
                type,
                parentId: parentId || null,
                branchId: branchId || null,
                description
            }
        });

        return NextResponse.json(account);
    } catch (error) {
        console.error('Accounting Chart POST Error:', error);
        return NextResponse.json({ error: 'Erro ao criar conta contábil. Verifique se o código é único.' }, { status: 500 });
    }
}
