const { PrismaClient } = require('@prisma/client');
const path = require('path');

// Manually configuring to the target database
const dbPath = path.join(__dirname, 'Pasta_Ativacao', 'prisma', 'dev.db');
const url = `file:${dbPath}`;

console.log('🎯 Conectando ao banco alvo:', url);

process.env.DATABASE_URL = url;

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: url
        }
    }
});

async function inspect() {
    try {
        console.log('🔄 Buscando usuários...');
        const count = await prisma.user.count();
        console.log(`\n👥 Total de Usuários: ${count}`);

        const users = await prisma.user.findMany({
            take: 10,
            select: { id: true, name: true, email: true, status: true, role: true }
        });

        if (users.length > 0) {
            console.log('\n📜 Lista (Top 10):');
            console.table(users);
        } else {
            console.log('   (Tabela vazia)');
        }

        const config = await prisma.systemConfig.findFirst();
        console.log(`\n🏢 Empresa Configurada: ${config ? config.companyName : 'Nenhuma'}`);

    } catch (e) {
        console.error('❌ Erro:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

inspect();
