/**
 * BIBLIOTECA DE RECONCILIAÇÃO FINANCEIRA
 * Sistema rigoroso para garantir integridade de saldos
 */

import { prisma } from '@/lib/prisma';

// ============================================
// TIPOS E INTERFACES
// ============================================

export interface ReconciliationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    summary: {
        totalRevenue: number;
        totalExpenses: number;
        balance: number;
        pendingInvoices: number;
        overduePayments: number;
    };
}

export interface BalanceAdjustment {
    accountId: string;
    amount: number;
    reason: string;
    type: 'CREDIT' | 'DEBIT';
}

// ============================================
// RECONCILIAÇÃO DIÁRIA
// ============================================

export async function performDailyReconciliation(date: Date = new Date()): Promise<ReconciliationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Define período (início e fim do dia)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    try {
        // 1. VERIFICAR FATURAS vs TRANSAÇÕES
        const invoiceReconciliation = await reconcileInvoices(startOfDay, endOfDay);
        errors.push(...invoiceReconciliation.errors);
        warnings.push(...invoiceReconciliation.warnings);

        // 2. VERIFICAR SALDOS DE CAIXA
        const cashReconciliation = await reconcileCashSessions(startOfDay, endOfDay);
        errors.push(...cashReconciliation.errors);
        warnings.push(...cashReconciliation.warnings);

        // 3. VERIFICAR DESPESAS
        const expenseReconciliation = await reconcileExpenses(startOfDay, endOfDay);
        errors.push(...expenseReconciliation.errors);
        warnings.push(...expenseReconciliation.warnings);

        // 4. VALIDAR CONTABILIDADE (Dupla Entrada)
        const accountingValidation = await validateDoubleEntry(startOfDay, endOfDay);
        errors.push(...accountingValidation.errors);

        // 5. CALCULAR RESUMO FINANCEIRO
        const summary = await calculateFinancialSummary(startOfDay, endOfDay);

        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            summary
        };

    } catch (error: any) {
        errors.push(`Erro fatal na reconciliação: ${error.message}`);
        return {
            isValid: false,
            errors,
            warnings,
            summary: {
                totalRevenue: 0,
                totalExpenses: 0,
                balance: 0,
                pendingInvoices: 0,
                overduePayments: 0
            }
        };
    }
}

// ============================================
// RECONCILIAR FATURAS
// ============================================

async function reconcileInvoices(startDate: Date, endDate: Date) {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Buscar faturas pagas (EXCLUINDO CANCELADAS - Conforme AGT Opção A)
    const paidInvoices = await prisma.invoice.findMany({
        where: {
            status: 'PAID',
            date: { gte: startDate, lte: endDate }
        },
        include: {
            _count: {
                select: { transactions: true }
            }
        }
    });

    for (const invoice of paidInvoices) {
        // Calcular total de transações para esta fatura
        const transactions = await prisma.transaction.findMany({
            where: { invoiceId: invoice.id }
        });

        const totalPaid = transactions.reduce((sum, t) => sum + t.amount, 0);

        // VALIDAÇÃO: Total pago deve corresponder ao total da fatura
        if (Math.abs(totalPaid - invoice.total) > 0.01) {
            errors.push(
                `Fatura ${invoice.invoiceNo}: Discrepância de pagamento. ` +
                `Esperado: ${invoice.total}, Recebido: ${totalPaid}`
            );
        }
    }

    // Verificar faturas sem transações
    const invoicesWithoutTransactions = paidInvoices.filter(
        inv => inv._count.transactions === 0
    );

    if (invoicesWithoutTransactions.length > 0) {
        warnings.push(
            `${invoicesWithoutTransactions.length} fatura(s) marcada(s) como PAID sem transações registradas`
        );
    }

    return { errors, warnings };
}

// ============================================
// RECONCILIAR CAIXA
// ============================================

async function reconcileCashSessions(startDate: Date, endDate: Date) {
    const errors: string[] = [];
    const warnings: string[] = [];

    const sessions = await prisma.cashSession.findMany({
        where: {
            startTime: { gte: startDate, lte: endDate }
        }
    });

    for (const session of sessions) {
        // Calcular transações da sessão
        const transactions = await prisma.transaction.findMany({
            where: {
                createdAt: { gte: session.startTime, lte: session.endTime || new Date() }
            }
        });

        const income = transactions
            .filter(t => t.type === 'INCOME')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = transactions
            .filter(t => t.type === 'EXPENSE')
            .reduce((sum, t) => sum + t.amount, 0);

        const expectedClosing = session.initialAmount + income - expenses;

        if (session.endTime && session.declaredTotal) {
            const difference = Math.abs(expectedClosing - session.declaredTotal);

            if (difference > 0.01) {
                errors.push(
                    `Sessão de Caixa ${session.id}: Divergência de ${difference.toFixed(2)} AOA. ` +
                    `Esperado: ${expectedClosing.toFixed(2)}, Fechado: ${session.declaredTotal.toFixed(2)}`
                );
            }
        }
    }

    return { errors, warnings };
}

// ============================================
// RECONCILIAR DESPESAS
// ============================================

async function reconcileExpenses(startDate: Date, endDate: Date) {
    const errors: string[] = [];
    const warnings: string[] = [];

    // EXCLUIR despesas canceladas (Conforme AGT Opção A)
    const expenses = await prisma.expense.findMany({
        where: {
            createdAt: { gte: startDate, lte: endDate },
            status: { not: 'CANCELLED' }  // ← CHAVE: Ignora canceladas
        }
    });

    // Verificar se todas têm transação correspondente
    for (const expense of expenses) {
        const transaction = await prisma.transaction.findFirst({
            where: { expenseId: expense.id }
        });

        if (!transaction) {
            warnings.push(
                `Despesa ${expense.id} (${expense.description}) sem transação correspondente`
            );
        }
    }

    return { errors, warnings };
}

// ============================================
// VALIDAR DUPLA ENTRADA
// ============================================

async function validateDoubleEntry(startDate: Date, endDate: Date) {
    const errors: string[] = [];

    const journalEntries = await prisma.journalEntry.findMany({
        where: {
            date: { gte: startDate, lte: endDate }
        },
        include: {
            lines: true
        }
    });

    for (const entry of journalEntries) {
        const totalDebits = entry.lines
            .reduce((sum, line) => sum + line.debit, 0);

        const totalCredits = entry.lines
            .reduce((sum, line) => sum + line.credit, 0);

        if (Math.abs(totalDebits - totalCredits) > 0.01) {
            errors.push(
                `Lançamento ${entry.id}: Débitos (${totalDebits}) ≠ Créditos (${totalCredits})`
            );
        }
    }

    return { errors };
}

// ============================================
// RESUMO FINANCEIRO
// ============================================

async function calculateFinancialSummary(startDate: Date, endDate: Date) {
    // EXCLUIR faturas canceladas dos cálculos (Conforme AGT Opção A)
    const revenue = await prisma.invoice.aggregate({
        where: {
            date: { gte: startDate, lte: endDate },
            status: { in: ['PAID', 'SENT'] }  // ← EXCLUIR CANCELLED
        },
        _sum: { total: true }
    });

    // EXCLUIR despesas canceladas (Conforme AGT Opção A)
    const expenses = await prisma.expense.aggregate({
        where: {
            createdAt: { gte: startDate, lte: endDate },
            status: { not: 'CANCELLED' }  // ← EXCLUIR CANCELLED
        },
        _sum: { amount: true }
    });

    const pendingInvoices = await prisma.invoice.count({
        where: {
            status: 'SENT',
            dueDate: { lt: new Date() }
        }
    });

    const overduePayments = await prisma.expense.count({
        where: {
            status: 'PENDING',
            dueDate: { lt: new Date() }
        }
    });

    return {
        totalRevenue: revenue._sum.total || 0,
        totalExpenses: expenses._sum.amount || 0,
        balance: (revenue._sum.total || 0) - (expenses._sum.amount || 0),
        pendingInvoices,
        overduePayments
    };
}

// ============================================
// GARANTIR SALDO POSITIVO
// ============================================

export async function ensurePositiveBalance(
    accountId: string,
    amount: number,
    operation: 'DEBIT' | 'CREDIT'
): Promise<{ allowed: boolean; currentBalance: number; adjustment?: BalanceAdjustment }> {

    // Buscar saldo atual da conta
    const account = await prisma.financialAccount.findUnique({
        where: { id: accountId }
    });

    if (!account) {
        throw new Error(`Conta ${accountId} não encontrada`);
    }

    const currentBalance = account.balance || 0;
    let newBalance = currentBalance;

    if (operation === 'DEBIT') {
        newBalance = currentBalance - amount;
    } else {
        newBalance = currentBalance + amount;
    }

    // REGRA: Saldo nunca pode ser negativo
    if (newBalance < 0) {
        const deficit = Math.abs(newBalance);

        // Opção 1: BLOQUEAR operação
        return {
            allowed: false,
            currentBalance,
            adjustment: {
                accountId,
                amount: deficit,
                reason: `Ajuste automático para prevenir saldo negativo`,
                type: 'CREDIT'
            }
        };
    }

    return {
        allowed: true,
        currentBalance,
    };
}

// ============================================
// AUTO-CORREÇÃO DE SALDO
// ============================================

export async function autoCorrectNegativeBalances(): Promise<{
    corrected: number;
    adjustments: BalanceAdjustment[];
}> {
    const adjustments: BalanceAdjustment[] = [];

    // Buscar todas as contas com saldo negativo
    const negativeAccounts = await prisma.financialAccount.findMany({
        where: {
            balance: { lt: 0 }
        }
    });

    for (const account of negativeAccounts) {
        const deficit = Math.abs(account.balance);

        // Criar ajuste de reconciliação
        await prisma.journalEntry.create({
            data: {
                date: new Date(),
                description: `Auto-correção de saldo negativo (${account.name})`,
                reference: `AUTO-ADJ-${Date.now()}`,
                lines: {
                    create: [
                        {
                            accountId: account.id,
                            credit: deficit,
                            description: 'Ajuste automático de reconciliação'
                        },
                        {
                            accountId: 'RECONCILIATION_ACCOUNT', // Conta de ajustes
                            debit: deficit,
                            description: 'Contrapartida de ajuste'
                        }
                    ]
                }
            }
        });

        // Atualizar saldo
        await prisma.financialAccount.update({
            where: { id: account.id },
            data: { balance: 0 }
        });

        adjustments.push({
            accountId: account.id,
            amount: deficit,
            reason: 'Saldo negativo detectado e corrigido automaticamente',
            type: 'CREDIT'
        });
    }

    return {
        corrected: negativeAccounts.length,
        adjustments
    };
}
