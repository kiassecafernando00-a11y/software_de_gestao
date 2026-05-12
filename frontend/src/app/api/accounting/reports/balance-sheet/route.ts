import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const branchId = searchParams.get('branchId');

        const where: any = {};
        if (branchId) where.branchId = branchId;

        // Balance Sheet (Balanço Patrimonial)
        // Values are accumulated from inception since it's a "snapshot" of the company's health
        const accounts = await prisma.chartOfAccount.findMany({
            where,
            include: {
                transactions: {
                    where: { status: 'COMPLETED' }
                }
            }
        });

        // Also add bank accounts (Class 1.2 typical)
        const bankAccounts = await prisma.bankAccount.findMany({ where });

        const balanceSheet = {
            assets: {
                total: 0,
                liquid: bankAccounts.reduce((sum, acc) => sum + acc.balance, 0),
                other: 0,
                accounts: [] as any[]
            },
            liabilities: {
                total: 0,
                accounts: [] as any[]
            },
            equity: {
                total: 0,
                accounts: [] as any[]
            }
        };

        // Bank Accounts as liquid assets
        bankAccounts.forEach(ba => {
            balanceSheet.assets.accounts.push({ name: `${ba.bankName} - ${ba.name}`, amount: ba.balance, type: 'LIQUID' });
        });

        accounts.forEach(acc => {
            const balance = acc.transactions.reduce((sum, t) => {
                // Logic based on account type: ASSET/EXPENSE increase with DEBIT (INCOME here simplified), decrease with CREDIT
                // This ERP uses INCOME/EXPENSE type on transactions.
                if (acc.type === 'ASSET' || acc.type === 'EXPENSE') {
                    return t.type === 'INCOME' ? sum + t.amount : sum - t.amount;
                } else {
                    return t.type === 'EXPENSE' ? sum + t.amount : sum - t.amount;
                }
            }, 0);

            const item = { name: acc.name, code: acc.code, amount: balance };

            if (acc.type === 'ASSET') {
                balanceSheet.assets.total += balance;
                balanceSheet.assets.accounts.push(item);
            } else if (acc.type === 'LIABILITY') {
                balanceSheet.liabilities.total += balance;
                balanceSheet.liabilities.accounts.push(item);
            } else if (acc.type === 'EQUITY') {
                balanceSheet.equity.total += balance;
                balanceSheet.equity.accounts.push(item);
            }
        });

        balanceSheet.assets.total += balanceSheet.assets.liquid;

        return NextResponse.json(balanceSheet);
    } catch (error) {
        console.error('Balance Sheet API Error:', error);
        return NextResponse.json({ error: 'Erro ao gerar Balanço Patrimonial' }, { status: 500 });
    }
}
