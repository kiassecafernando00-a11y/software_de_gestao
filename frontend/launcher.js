const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

// Configuration
// We are in bin/system/launcher.js
// We need to go up two levels to get to Root (SISTEMA/)
const ROOT_DIR = path.resolve(__dirname, '..', '..');

const DB_SOURCE = path.join(ROOT_DIR, 'dev.db');
const DB_DEST_DIR = path.join(ROOT_DIR, 'prisma');
const DB_DEST = path.join(DB_DEST_DIR, 'dev.db');
const DB_BACKUP = path.join(DB_DEST_DIR, 'dev.db.old.bak');

console.log('=============================================');
console.log('   KIASOFT - INICIALIZADOR AUTOMATICO');
console.log('=============================================');

// 1. Database Auto-Restore
if (fs.existsSync(DB_SOURCE)) {
    console.log('[AUTO] Banco de dados antigo encontrado (dev.db).');

    try {
        // Ensure prisma dir exists
        if (!fs.existsSync(DB_DEST_DIR)) {
            fs.mkdirSync(DB_DEST_DIR, { recursive: true });
        }

        // Backup existing
        if (fs.existsSync(DB_DEST)) {
            console.log('[AUTO] Fazendo backup do banco atual...');
            fs.copyFileSync(DB_DEST, DB_BACKUP);
        }

        // Restore new
        console.log('[AUTO] Importando banco de dados antigo...');
        fs.copyFileSync(DB_SOURCE, DB_DEST);

        // Initial attempt at migration (if prisma cli is available)
        console.log('[AUTO] Tentando aplicar atualizaçoes (Migracao)...');
        try {
            // Try to find prisma executable inside root node_modules
            const prismaExec = path.join(ROOT_DIR, 'node_modules', '.bin', 'prisma');
            const schemaPath = path.join(ROOT_DIR, 'prisma', 'schema.prisma');

            let cmd = `npx prisma migrate deploy --schema="${schemaPath}"`;
            if (fs.existsSync(prismaExec)) {
                // Use local binary if possible (Windows uses .cmd usually)
                cmd = `"${prismaExec}.cmd" migrate deploy --schema="${schemaPath}"`;
            } else if (fs.existsSync(prismaExec + '.cmd')) {
                cmd = `"${prismaExec}.cmd" migrate deploy --schema="${schemaPath}"`;
            }

            console.log(`[EXEC] ${cmd}`);
            // Run inside ROOT
            execSync(cmd, { stdio: 'inherit', cwd: ROOT_DIR });
            console.log('[SUCCESS] Banco de dados atualizado!');
        } catch (migErr) {
            console.warn('[WARN] Nao foi possivel migrar automaticamente. O sistema tentara rodar mesmo assim.');
            console.warn('Erro:', migErr.message);
        }

        // Rename source to avoid re-importing loop
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        fs.renameSync(DB_SOURCE, `${DB_SOURCE}.imported.${timestamp}`);
        console.log('[AUTO] Arquivo dev.db renomeado para evitar duplicidade.');

    } catch (err) {
        console.error('[ERRO] Falha na importacao automatica:', err);
    }
} else {
    console.log('[INFO] Nenhum banco de dados para importar (dev.db nao encontrado na raiz).');
}

// 2. Start Server
console.log('\n[BOOT] Iniciando Servidor Next.js...');
const serverPath = path.join(ROOT_DIR, 'server.js');

if (!fs.existsSync(serverPath)) {
    console.error(`[FATAL] server.js nao encontrado em: ${serverPath}`);
    // Create error log
    fs.writeFileSync(path.join(ROOT_DIR, 'boot_error.log'), `FATAL: server.js not found at ${serverPath}`);
    process.exit(1);
}

// Spawn server.js
// 3. Resolve Database Path Absolute
const absoluteDbPath = 'file:' + path.join(ROOT_DIR, 'prisma', 'dev.db');
console.log(`[BOOT] Configurando Banco de Dados: ${absoluteDbPath}`);

// Spawn server.js using the SAME node executable that started this script
const socket = fs.openSync(path.join(ROOT_DIR, 'system.log'), 'a');
const server = spawn(process.execPath, ['server.js'], {
    stdio: ['ignore', socket, socket], // Redirect output to log file silently
    cwd: ROOT_DIR,
    detached: true, // Allow it to run independently
    windowsHide: true, // Hide the console window
    env: {
        ...process.env,
        DATABASE_URL: absoluteDbPath,
        PORT: '3000',
        HOSTNAME: '0.0.0.0'
    }
});

server.unref(); // Allow this launcher to exit while server keeps running
console.log('[SUCCESS] Servidor iniciado em segundo plano.');
process.exit(0);
