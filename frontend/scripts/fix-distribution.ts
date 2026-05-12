
import fs from 'fs';
import path from 'path';

const TARGET_DIR = path.join(process.cwd(), 'Pasta_Ativacao');

// 1. Define Allow List (Keep ONLY these)
const ALLOWED_FILES = [
    '.env',
    'server.js',
    'package.json',
    'node.exe',
    'dev.db',
    'INICIAR_SISTEMA.bat',
    'PARAR_SISTEMA.bat',
    'Kiasoft.vbs',
    'server_runner.bat',
    'criar_atalho.bat',
    'LEIA-ME.txt'
];

const ALLOWED_DIRS = [
    '.next',
    'node_modules',
    'public',
    'prisma',
    'scripts' // We keep scripts folder but will clean inside it
];

// Scripts to keep inside 'scripts' folder
const ALLOWED_SCRIPTS = [
    'migrate-db.js',
    'create-shortcut.js'
];

async function main() {
    console.log(`🧹 Starting Aggressive Cleanup of: ${TARGET_DIR}`);

    if (!fs.existsSync(TARGET_DIR)) {
        console.error('❌ Folder Pasta_Ativacao not found!');
        return;
    }

    const items = fs.readdirSync(TARGET_DIR);

    for (const item of items) {
        const itemPath = path.join(TARGET_DIR, item);
        const stats = fs.statSync(itemPath);

        if (stats.isDirectory()) {
            if (!ALLOWED_DIRS.includes(item)) {
                console.log(`🗑️ Deleting directory: ${item}`);
                fs.rmSync(itemPath, { recursive: true, force: true });
            } else if (item === 'scripts') {
                // Clean inside scripts
                const scriptFiles = fs.readdirSync(itemPath);
                for (const sf of scriptFiles) {
                    if (!ALLOWED_SCRIPTS.includes(sf)) {
                        console.log(`🗑️ Deleting script: scripts/${sf}`);
                        fs.unlinkSync(path.join(itemPath, sf));
                    }
                }
            }
        } else {
            if (!ALLOWED_FILES.includes(item)) {
                console.log(`🗑️ Deleting file: ${item}`);
                fs.unlinkSync(itemPath);
            }
        }
    }

    // 2. Fix .env
    console.log('🔧 Fixing .env for Database...');
    const envPath = path.join(TARGET_DIR, '.env');
    const envContent = `DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET=secret_dist_key_kiasoft_2024
NEXTAUTH_URL=http://localhost:3000
ADMIN_SETUP_TOKEN=ADMIN-CONTA
PORT=3000
HOSTNAME=0.0.0.0`;
    fs.writeFileSync(envPath, envContent);

    // 3. Patch server.js to debug DB connection
    console.log('💉 Patching server.js to enforce .env loading...');
    const serverPath = path.join(TARGET_DIR, 'server.js');
    if (fs.existsSync(serverPath)) {
        let content = fs.readFileSync(serverPath, 'utf8');
        // Inject debug log at top
        if (!content.includes('console.log("Active DATABASE_URL:", process.env.DATABASE_URL)')) {
            const patch = `
console.log("==================================================");
console.log("🚀 Kiasoft Server Starting...");
console.log("📂 CWD:", process.cwd());
// Force load env from current dir if not loaded
const fs = require('fs');
const path = require('path');
const dotenv = require('path').resolve(process.cwd(), '.env');
if (fs.existsSync(dotenv)) {
    console.log("📄 Loading .env from:", dotenv);
    require('fs').readFileSync(dotenv, 'utf-8').split('\\n').forEach(line => {
        const [key, val] = line.split('=');
        if (key && val) process.env[key.trim()] = val.trim().replace(/"/g, '');
    });
}
console.log("🗄️  Active DATABASE_URL:", process.env.DATABASE_URL || "NOT SET");
console.log("==================================================");
`;
            fs.writeFileSync(serverPath, patch + content);
        }
    }

    console.log('✅ Cleanup and Fix Complete!');
}

main();
