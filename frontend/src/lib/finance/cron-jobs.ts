/**
 * JOB AUTOMATIZADO DE RECONCILIAÇÃO FINANCEIRA
 * Executa verificações periódicas e correções automáticas
 */

import { CronJob } from 'cron';
import { performDailyReconciliation, autoCorrectNegativeBalances } from '@/lib/finance/reconciliation';
import { prisma } from '@/lib/prisma';

// ============================================
// RECONCILIAÇÃO DIÁRIA (23:59 todos os dias)
// ============================================

export const dailyReconciliationJob = new CronJob(
    '59 23 * * *', // Às 23:59 todos os dias
    async function () {
        console.log('🔍 [CRON] Iniciando reconciliação diária automática...');

        try {
            const result = await performDailyReconciliation();

            // Registrar resultado
            await prisma.auditLog.create({
                data: {
                    action: 'AUTO_DAILY_RECONCILIATION',
                    entity: 'System',
                    details: JSON.stringify({
                        isValid: result.isValid,
                        errorsCount: result.errors.length,
                        warningsCount: result.warnings.length,
                        summary: result.summary
                    })
                }
            });

            if (result.errors.length > 0) {
                console.error('⚠️ [CRON] Reconciliação concluída com erros:', result.errors);

                // TODO: Enviar email/notificação para admin
                await notifyAdmin('Erros na reconciliação diária', result.errors);
            } else {
                console.log('✅ [CRON] Reconciliação diária concluída com sucesso!');
            }

        } catch (error: any) {
            console.error('❌ [CRON] Erro fatal na reconciliação:', error);
            await notifyAdmin('Erro fatal na reconciliação', [error.message]);
        }
    },
    null,
    false, // Não iniciar automaticamente
    'Africa/Luanda' // Timezone de Angola
);

// ============================================
// VERIFICAÇÃO DE SALDOS (A cada hora)
// ============================================

export const hourlyBalanceCheckJob = new CronJob(
    '0 * * * *', // A cada hora
    async function () {
        console.log('💰 [CRON] Verificando saldos negativos...');

        try {
            const negativeAccounts = await prisma.financialAccount.findMany({
                where: { balance: { lt: 0 } }
            });

            if (negativeAccounts.length > 0) {
                console.warn(`⚠️ [CRON] ${negativeAccounts.length} conta(s) com saldo negativo detectada(s)`);

                // Auto-correção automática
                const result = await autoCorrectNegativeBalances();

                console.log(`✅ [CRON] ${result.corrected} conta(s) corrigida(s) automaticamente`);

                // Notificar admin sobre correções
                if (result.corrected > 0) {
                    await notifyAdmin(
                        `${result.corrected} saldo(s) negativo(s) corrigido(s)`,
                        result.adjustments.map(adj =>
                            `Conta ${adj.accountId}: ${adj.amount} AOA (${adj.reason})`
                        )
                    );
                }
            } else {
                console.log('✅ [CRON] Todos os saldos estão positivos');
            }

        } catch (error: any) {
            console.error('❌ [CRON] Erro na verificação de saldos:', error);
        }
    },
    null,
    false,
    'Africa/Luanda'
);

// ============================================
// FECHAMENTO MENSAL (1º dia do mês às 00:00)
// ============================================

export const monthlyClosingJob = new CronJob(
    '0 0 1 * *', // 00:00 do dia 1 de cada mês
    async function () {
        console.log('📅 [CRON] Iniciando fechamento mensal...');

        try {
            // Obter mês anterior
            const now = new Date();
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

            // Reconciliação completa do mês
            const result = await performDailyReconciliation(lastDayOfMonth);

            // Criar registro de fechamento
            await prisma.auditLog.create({
                data: {
                    action: 'MONTHLY_CLOSING',
                    entity: 'System',
                    details: JSON.stringify({
                        month: lastMonth.toISOString(),
                        summary: result.summary,
                        isValid: result.isValid,
                        errors: result.errors,
                        warnings: result.warnings
                    })
                }
            });

            console.log('✅ [CRON] Fechamento mensal concluído');

        } catch (error: any) {
            console.error('❌ [CRON] Erro no fechamento mensal:', error);
        }
    },
    null,
    false,
    'Africa/Luanda'
);

// ============================================
// HELPER: Notificar Admin
// ============================================

async function notifyAdmin(subject: string, messages: string[]) {
    // Criar notificação no sistema
    await prisma.auditLog.create({
        data: {
            action: 'SYSTEM_ALERT',
            entity: 'Notification',
            details: JSON.stringify({
                subject,
                messages,
                timestamp: new Date().toISOString()
            })
        }
    });

    // TODO: Implementar envio de email/SMS/WhatsApp
    console.log(`📧 [NOTIFICAÇÃO] ${subject}`);
    messages.forEach(msg => console.log(`  - ${msg}`));
}

// ============================================
// INICIALIZAR JOBS
// ============================================

export function startFinancialJobs() {
    console.log('🚀 Iniciando jobs financeiros automáticos...');

    dailyReconciliationJob.start();
    hourlyBalanceCheckJob.start();
    monthlyClosingJob.start();

    console.log('✅ Jobs financeiros iniciados:');
    console.log('  - Reconciliação diária: 23:59');
    console.log('  - Verificação de saldos: A cada hora');
    console.log('  - Fechamento mensal: Dia 1 às 00:00');
}

export function stopFinancialJobs() {
    dailyReconciliationJob.stop();
    hourlyBalanceCheckJob.stop();
    monthlyClosingJob.stop();

    console.log('⏹️ Jobs financeiros parados');
}
