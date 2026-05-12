
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const accounts = [
        // ASSETS
        { code: '1.1', name: 'Caixa Geral', type: 'ASSET', isSystem: true, description: 'Dinheiro em espécie' },
        { code: '1.2', name: 'Bancos', type: 'ASSET', isSystem: true, description: 'Contas bancárias' },
        { code: '1.3', name: 'Clientes (Receber)', type: 'ASSET', isSystem: true, description: 'Valores a receber de clientes' },
        { code: '1.4', name: 'Estoque', type: 'ASSET', isSystem: true, description: 'Valor do inventário' },

        // LIABILITIES
        { code: '2.1', name: 'Fornecedores (Pagar)', type: 'LIABILITY', isSystem: true, description: 'Valores a pagar a fornecedores' },
        { code: '2.2', name: 'Impostos a Pagar', type: 'LIABILITY', isSystem: true, description: 'IVA e outros impostos recolhidos' },

        // EQUITY
        { code: '3.1', name: 'Capital Social', type: 'EQUITY', isSystem: true },
        { code: '3.2', name: 'Lucros Acumulados', type: 'EQUITY', isSystem: true },

        // REVENUE
        { code: '4.1', name: 'Venda de Mercadorias', type: 'REVENUE', isSystem: true },
        { code: '4.2', name: 'Prestação de Serviços', type: 'REVENUE', isSystem: true },

        // EXPENSES
        { code: '5.1', name: 'Custo das Mercadorias Vendidas', type: 'EXPENSE', isSystem: true },
        { code: '5.2', name: 'Despesas Operacionais', type: 'EXPENSE', isSystem: true },
    ];

    for (const acc of accounts) {
        await prisma.account.upsert({
            where: { code: acc.code },
            update: {},
            create: acc,
        });
        console.log(`Synced Account: ${acc.code} - ${acc.name}`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
