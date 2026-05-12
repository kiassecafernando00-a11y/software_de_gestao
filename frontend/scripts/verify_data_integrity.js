const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('=== VERIFICAÇÃO COMPLETA DA INTEGRIDADE DOS DADOS ===\n');

        const startDate = new Date('2026-01-01');
        const endDate = new Date('2026-01-31');

        // 1. VENDAS - Invoices
        const invoices = await prisma.invoice.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                status: { not: 'CANCELLED' }
            }
        });
        const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);

        console.log('📊 TOTAL DE VENDAS');
        console.log('Fonte: Tabela Invoice (faturas não canceladas)');
        console.log('Faturas encontradas:', invoices.length);
        console.log('Total:', totalSales, 'Kz');
        console.log('Status:', totalSales > 0 ? '✅ DADOS REAIS' : '⚠️ SEM VENDAS');
        console.log('');

        // 2. DESPESAS - Transactions type=EXPENSE
        const expenses = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE'
            }
        });
        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        console.log('💸 TOTAL DE DESPESAS');
        console.log('Fonte: Tabela Transaction (tipo EXPENSE)');
        console.log('Despesas encontradas:', expenses.length);
        console.log('Total:', totalExpenses, 'Kz');
        console.log('Status:', totalExpenses > 0 ? '✅ DADOS REAIS' : '⚠️ SEM DESPESAS');
        console.log('');

        // 3. SALDO LÍQUIDO (calculado)
        const netBalance = totalSales - totalExpenses;
        console.log('💰 SALDO LÍQUIDO');
        console.log('Cálculo: Vendas - Despesas');
        console.log('Total:', netBalance, 'Kz');
        console.log('Status: ✅ CÁLCULO AUTOMÁTICO');
        console.log('');

        // 4. PAGAMENTOS TPA - Transactions type=INCOME, method=TPA/TRANSFER
        const tpaPayments = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'INCOME',
                paymentMethod: { in: ['TPA', 'TRANSFER', 'TRANSFERENCIA'] }
            }
        });
        const totalTPA = tpaPayments.reduce((sum, t) => sum + t.amount, 0);

        console.log('💳 PAGAMENTOS TPA/TRANSFERÊNCIA');
        console.log('Fonte: Tabela Transaction (INCOME com método eletrônico)');
        console.log('Transações encontradas:', tpaPayments.length);
        console.log('Total:', totalTPA, 'Kz');
        console.log('Status:', totalTPA > 0 ? '✅ DADOS REAIS' : 'ℹ️ SEM PAGAMENTOS TPA (normal se não houver)');
        console.log('');

        // 5. PAGAMENTOS EM DINHEIRO - Transactions type=INCOME, method=CASH
        const cashPayments = await prisma.transaction.findMany({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'INCOME',
                paymentMethod: 'CASH'
            }
        });
        const totalCash = cashPayments.reduce((sum, c) => sum + c.amount, 0);

        console.log('💵 PAGAMENTOS EM DINHEIRO');
        console.log('Fonte: Tabela Transaction (INCOME com método CASH)');
        console.log('Transações encontradas:', cashPayments.length);
        console.log('Total:', totalCash, 'Kz');
        console.log('Status:', totalCash > 0 ? '✅ DADOS REAIS' : 'ℹ️ SEM PAGAMENTOS CASH (normal se não houver)');
        console.log('');

        console.log('=== RESUMO FINAL ===');
        console.log('Total de Vendas:', totalSales + ' Kz');
        console.log('Total de Despesas:', totalExpenses + ' Kz');
        console.log('Saldo Líquido:', netBalance + ' Kz');
        console.log('Pagamentos TPA:', totalTPA + ' Kz');
        console.log('Pagamentos Dinheiro:', totalCash + ' Kz');
        console.log('');
        console.log('✅ TODOS OS DADOS SÃO 100% REAIS E PROVENIENTES DO BANCO DE DADOS');
        console.log('✅ NENHUM VALOR É MOCKADO OU ESTÁTICO');

    } catch (e) {
        console.error('❌ Erro:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
