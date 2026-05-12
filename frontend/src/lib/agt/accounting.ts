/**
 * AGT ACCOUNTING VALIDATION
 * Validates double-entry bookkeeping compliance
 */

import { prisma } from '@/lib/prisma';

export interface AccountingValidationResult {
    isBalanced: boolean;
    totalDebits: number;
    totalCredits: number;
    difference: number;
    errors: string[];
    warnings: string[];
}

/**
 * Validates that all journal entries are balanced (debits = credits)
 */
export async function validateDoubleEntry(
    startDate?: Date,
    endDate?: Date
): Promise<AccountingValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Build date filter
    const where: any = { status: 'POSTED' };
    if (startDate && endDate) {
        where.date = { gte: startDate, lte: endDate };
    }

    // Fetch all posted journal entries
    const entries = await prisma.journalEntry.findMany({
        where,
        include: { lines: true }
    });

    let totalDebits = 0;
    let totalCredits = 0;

    // Validate each entry
    for (const entry of entries) {
        const entryDebits = entry.lines.reduce((sum, line) => sum + line.debit, 0);
        const entryCredits = entry.lines.reduce((sum, line) => sum + line.credit, 0);

        totalDebits += entryDebits;
        totalCredits += entryCredits;

        // Check balance for this entry
        const diff = Math.abs(entryDebits - entryCredits);
        if (diff > 0.01) {
            errors.push(
                `Lançamento ${entry.id} desbalanceado: ` +
                `Débitos=${entryDebits.toFixed(2)}, ` +
                `Créditos=${entryCredits.toFixed(2)}, ` +
                `Diferença=${diff.toFixed(2)}`
            );
        }

        // Warn if entry has only one line (not typical for double-entry)
        if (entry.lines.length < 2) {
            warnings.push(
                `Lançamento ${entry.id} tem apenas ${entry.lines.length} linha(s). ` +
                `Dupla entrada requer pelo menos 2 linhas.`
            );
        }
    }

    const overallDifference = Math.abs(totalDebits - totalCredits);

    return {
        isBalanced: overallDifference < 0.01 && errors.length === 0,
        totalDebits: parseFloat(totalDebits.toFixed(2)),
        totalCredits: parseFloat(totalCredits.toFixed(2)),
        difference: parseFloat(overallDifference.toFixed(2)),
        errors,
        warnings
    };
}

/**
 * Generates Balance Sheet (Balanço Patrimonial)
 */
export async function generateBalanceSheet(date: Date = new Date()) {
    // Get all accounts with their current balances
    const accounts = await prisma.financialAccount.findMany({
        orderBy: [{ type: 'asc' }, { code: 'asc' }]
    });

    const assets = accounts.filter(a => a.type === 'ASSET');
    const liabilities = accounts.filter(a => a.type === 'LIABILITY');
    const equity = accounts.filter(a => a.type === 'EQUITY');

    const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, a) => sum + a.balance, 0);
    const totalEquity = equity.reduce((sum, a) => sum + a.balance, 0);

    // In accounting: Assets = Liabilities + Equity
    const isBalanced = Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01;

    return {
        date: date.toISOString().split('T')[0],
        assets: {
            accounts: assets.map(a => ({ code: a.code, name: a.name, balance: a.balance })),
            total: parseFloat(totalAssets.toFixed(2))
        },
        liabilities: {
            accounts: liabilities.map(a => ({ code: a.code, name: a.name, balance: a.balance })),
            total: parseFloat(totalLiabilities.toFixed(2))
        },
        equity: {
            accounts: equity.map(a => ({ code: a.code, name: a.name, balance: a.balance })),
            total: parseFloat(totalEquity.toFixed(2))
        },
        isBalanced,
        equation: `${totalAssets.toFixed(2)} = ${totalLiabilities.toFixed(2)} + ${totalEquity.toFixed(2)}`
    };
}

/**
 * Generates Income Statement (DRE - Demonstração do Resultado do Exercício)
 */
export async function generateIncomeStatement(startDate: Date, endDate: Date) {
    const accounts = await prisma.financialAccount.findMany({
        where: {
            type: { in: ['REVENUE', 'EXPENSE'] }
        },
        include: {
            entries: {
                where: {
                    entry: {
                        date: { gte: startDate, lte: endDate },
                        status: 'POSTED'
                    }
                },
                include: { entry: true }
            }
        }
    });

    const revenue = accounts.filter(a => a.type === 'REVENUE');
    const expenses = accounts.filter(a => a.type === 'EXPENSE');

    // Calculate totals from entries in the period
    const revenueTotal = revenue.reduce((sum, acc) => {
        const accountTotal = acc.entries.reduce((s, e) => s + e.credit - e.debit, 0);
        return sum + accountTotal;
    }, 0);

    const expenseTotal = expenses.reduce((sum, acc) => {
        const accountTotal = acc.entries.reduce((s, e) => s + e.debit - e.credit, 0);
        return sum + accountTotal;
    }, 0);

    const netIncome = revenueTotal - expenseTotal;

    return {
        period: {
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0]
        },
        revenue: {
            accounts: revenue.map(a => ({
                code: a.code,
                name: a.name,
                amount: a.entries.reduce((s, e) => s + e.credit - e.debit, 0)
            })),
            total: parseFloat(revenueTotal.toFixed(2))
        },
        expenses: {
            accounts: expenses.map(a => ({
                code: a.code,
                name: a.name,
                amount: a.entries.reduce((s, e) => s + e.debit - e.credit, 0)
            })),
            total: parseFloat(expenseTotal.toFixed(2))
        },
        netIncome: parseFloat(netIncome.toFixed(2)),
        profitMargin: revenueTotal > 0 ? ((netIncome / revenueTotal) * 100).toFixed(2) + '%' : 'N/A'
    };
}
