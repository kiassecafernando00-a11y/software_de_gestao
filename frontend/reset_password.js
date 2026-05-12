const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const path = require('path');
const readline = require('readline');

const dbPath = 'file:' + path.join(__dirname, 'prisma', 'dev.db');
console.log('Connecting to DB:', dbPath);

const prisma = new PrismaClient({
    datasources: { db: { url: dbPath } }
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function main() {
    try {
        console.log('\n=== FERRAMENTA DE RESET DE SENHA ===');

        const email = await question('Digite o EMAIL do usuario: ');
        if (!email) { console.log('Email obrigatorio.'); process.exit(1); }

        const user = await prisma.user.findUnique({ where: { email: email.trim() } });

        if (!user) {
            console.log('\n[ERRO] Usuario nao encontrado com este email!');
            console.log('Verifique se digitou corretamente (maiusculas/minusculas importam).');
            process.exit(1);
        }

        console.log(`\nUsuario Encontrado: ${user.name} (${user.role})`);

        const newPass = await question('Digite a NOVA SENHA: ');
        if (!newPass) { console.log('Senha obrigatoria.'); process.exit(1); }

        console.log('Criptografando senha...');
        const hashedPassword = await bcrypt.hash(newPass, 12);

        await prisma.user.update({
            where: { email: email.trim() },
            data: {
                password: hashedPassword,
                status: 'APPROVED' // Force approve just in case
            }
        });

        console.log('\n[SUCESSO] Senha atualizada com sucesso!');
        console.log('Agora voce pode fazer login com a nova senha.');

    } catch (e) {
        console.error('\n[ERRO FATAL]', e);
    } finally {
        await prisma.$disconnect();
        rl.close();
        // Keep window open for a moment
        setTimeout(() => { }, 5000);
    }
}

main();
