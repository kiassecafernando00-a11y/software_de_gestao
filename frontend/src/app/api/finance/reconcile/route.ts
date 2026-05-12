import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
    performDailyReconciliation,
    autoCorrectNegativeBalances,
    ensurePositiveBalance
} from '@/lib/finance/reconciliation';

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const action = searchParams.get('action') || 'daily';

        switch (action) {
            case 'daily':
                return await handleDailyReconciliation(req);

            case 'auto_correct':
                return await handleAutoCorrection();

            case 'check_balance':
                return await handleBalanceCheck(req);

            case 'legacy': // Manter reconciliação antiga de caixa
                return await handleLegacyCashReconciliation();

            default:
                return NextResponse.json(
                    { error: 'Ação inválida. Use: daily, auto_correct, check_balance, legacy' },
                    { status: 400 }
                );
        }

    } catch (error: any) {
        console.error('Reconciliation error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Nova reconciliação completa
async function handleDailyReconciliation(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get('date');
    const date = dateParam ? new Date(dateParam) : new Date();

    console.log('🔍 Executando reconciliação diária para:', date.toLocaleDateString('pt-AO'));

    const result = await performDailyReconciliation(date);

    await prisma.auditLog.create({
        data: {
            action: 'DAILY_RECONCILIATION',
            entity: 'System',
            details: JSON.stringify({
                date: date.toISOString(),
                isValid: result.isValid,
                errorsCount: result.errors.length,
                summary: result.summary
            })
        }
    });

    return NextResponse.json({
        success: result.isValid,
        date: date.toISOString(),
        summary: result.summary,
        errors: result.errors,
        warnings: result.warnings,
        message: result.isValid
            ? '✅ Reconciliação concluída com sucesso!'
            : '⚠️ Reconciliação concluída com erros'
    });
}

// Auto-correção de saldos negativos
async function handleAutoCorrection() {
    console.log('🔧 Executando auto-correção de saldos negativos...');

    const result = await autoCorrectNegativeBalances();

    await prisma.auditLog.create({
        data: {
            action: 'AUTO_CORRECTION',
            entity: 'Account',
            details: JSON.stringify({
                correctedAccounts: result.corrected,
                adjustments: result.adjustments
            })
        }
    });

    return NextResponse.json({
        success: true,
        corrected: result.corrected,
        adjustments: result.adjustments,
        message: result.corrected > 0
            ? `✅ ${result.corrected} conta(s) corrigida(s)`
            : '✅ Nenhuma correção necessária'
    });
}

// Verificar saldo específico
async function handleBalanceCheck(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const accountId = searchParams.get('accountId');

    if (!accountId) {
        return NextResponse.json({ error: 'accountId é obrigatório' }, { status: 400 });
    }

    const account = await prisma.financialAccount.findUnique({
        where: { id: accountId }
    });

    if (!account) {
        return NextResponse.json({ error: 'Conta não encontrada' }, { status: 404 });
    }

    return NextResponse.json({
        accountId: account.id,
        accountName: account.name,
        balance: account.balance,
        status: account.balance >= 0 ? 'positive' : 'negative',
        isHealthy: account.balance >= 0
    });
}

// Reconciliação legacy (antiga de caixa)
async function handleLegacyCashReconciliation() {
    const report = {
        sessionsChecked: 0,
        sessionsFixed: 0,
        totalCorrection: 0
    };

    const cashSessions = await prisma.cashSession.findMany({
        include: { transactions: true }
    });

    report.sessionsChecked = cashSessions.length;

    for (const sess of cashSessions) {
        let realTotal = 0;

        for (const t of sess.transactions) {
            if (t.type === 'INCOME') realTotal += t.amount;
            else if (t.type === 'EXPENSE') realTotal -= t.amount;
            else if (t.type === 'REFUND') realTotal += t.amount;
        }

        realTotal = Math.round(realTotal * 100) / 100;

        if (Math.abs(sess.calculatedTotal - realTotal) > 0.01) {
            const diff = realTotal - sess.calculatedTotal;
            await prisma.cashSession.update({
                where: { id: sess.id },
                data: { calculatedTotal: realTotal }
            });
            report.sessionsFixed++;
            report.totalCorrection += diff;
        }
    }

    return NextResponse.json({
        success: true,
        report,
        message: `Reconciliação legacy concluída. ${report.sessionsFixed} caixas corrigidos.`
    });
}
