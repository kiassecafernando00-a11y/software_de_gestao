const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function queryJanuary() {
    try {
        const start = new Date(2026, 0, 1, 0, 0, 0); // Jan 1st
        const end = new Date(2026, 1, 0, 23, 59, 59, 999); // Jan 31st

        const invoices = await prisma.invoice.findMany({
            where: {
                createdAt: { gte: start, lte: end },
                status: { in: ['PAID', 'RECEIPT', 'COMPLETED', 'FAC_REC'] }
            }
        });

        const bankMethods = ['TRANSFER', 'CARD', 'TPA', 'DEPOSITO', 'DEPÓSITO', 'MULTICAIXA', 'MULTCAIXA', 'ONLINE', 'QR', 'STRIPE', 'PAYPAL'];

        let cashTotal = 0;
        let bankTotal = 0;
        let count = 0;

        invoices.forEach(inv => {
            const amount = Number(inv.totalAmount);
            const method = (inv.paymentMethod || 'Dinheiro').toUpperCase();
            
            if (bankMethods.some(m => method.includes(m))) {
                bankTotal += amount;
            } else {
                cashTotal += amount;
            }
            count++;
        });

        console.log('--- RELATÓRIO DE JANEIRO 2026 ---');
        console.log(`Total de Faturas: ${count}`);
        console.log(`Dinheiro em Mão: ${cashTotal.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' })}`);
        console.log(`Transferência/Banco: ${bankTotal.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' })}`);
        console.log(`Faturamento Bruto: ${(cashTotal + bankTotal).toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' })}`);
        console.log('---------------------------------');

    } catch (error) {
        console.error('Erro na consulta:', error);
    } finally {
        await prisma.$disconnect();
    }
}

queryJanuary();
