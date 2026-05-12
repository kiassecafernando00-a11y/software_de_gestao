
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'Distribuicao');
const STANDALONE_DIR = path.join(ROOT_DIR, '.next', 'standalone');
const STATIC_DIR = path.join(ROOT_DIR, '.next', 'static');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PRISMA_DIR = path.join(ROOT_DIR, 'prisma');

function copyRecursiveSync(src: string, dest: string, ignoreList: string[] = []) {
    if (!fs.existsSync(src)) return;
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
        fs.readdirSync(src).forEach(childItemName => {
            if (ignoreList.includes(childItemName)) return;
            copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName), ignoreList);
        });
    } else {
        if (ignoreList.includes(path.basename(src))) return;
        if (!fs.existsSync(path.dirname(dest))) fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
    }
}

async function main() {
    console.log('📦 Starting CLEAN Web Distribution Build (v2)...');

    // 1. Force Clean
    if (fs.existsSync(DIST_DIR)) {
        console.log('🔥 Deleting existing distribution folder...');
        try {
            fs.rmSync(DIST_DIR, { recursive: true, force: true });
        } catch (e) {
            console.warn('⚠️ Could not fully delete Distribuicao folder. Overwriting...');
        }
    }
    fs.mkdirSync(DIST_DIR, { recursive: true });

    // 2. Run Build
    console.log('🏗️ Running Next.js Build...');
    execSync('npm run build', { stdio: 'inherit' });

    // 3. Copy Application Files
    console.log('📂 Copying Standalone Application...');
    // Exclude source folders that might be in standalone? Usually not, but let's be safe.
    copyRecursiveSync(STANDALONE_DIR, DIST_DIR, ['.env']); // Don't copy .env from dev

    console.log('📂 Copying Static Assets...');
    copyRecursiveSync(STATIC_DIR, path.join(DIST_DIR, '.next', 'static'));

    console.log('📂 Copying Public Assets...');
    copyRecursiveSync(PUBLIC_DIR, path.join(DIST_DIR, 'public'));

    // 4. Database Setup (Root Strategy)
    console.log('📂 Setting up Database...');
    const PRISMA_DIST = path.join(DIST_DIR, 'prisma');

    // Copy Prisma folder BUT EXCLUDE dev.db (we want it in root)
    copyRecursiveSync(PRISMA_DIR, PRISMA_DIST, ['dev.db', 'dev.db.journal', 'dev.db.bak', 'dev.db.backup', 'migrations']);
    // Wait, we NEED migrations folder for `migrate deploy`? Yes.
    // So only exclude DB files.
    // Re-copy migrations specifically if excluded? No, logic above excludes 'migrations' if listed.
    // Let's NOT exclude migrations.

    // We do copy Migrations
    copyRecursiveSync(path.join(PRISMA_DIR, 'migrations'), path.join(PRISMA_DIST, 'migrations'));

    // COPY CLEAN DB to ROOT
    const cleanDbSource = path.join(PRISMA_DIR, 'dev.db');
    const rootDbDest = path.join(DIST_DIR, 'dev.db');
    if (fs.existsSync(cleanDbSource)) {
        console.log('✅ Copying Clean Database to Root...');
        fs.copyFileSync(cleanDbSource, rootDbDest);
    } else {
        console.warn('⚠️ No dev.db found in prisma/ folder. Distribution will start without DB (schema only).');
    }

    // 5. Configuration (.env)
    console.log('⚙️ Configuring Environment...');
    const envContent = `DATABASE_URL="file:dev.db"
NEXTAUTH_SECRET=secret_dist_key_kiasoft_2024
NEXTAUTH_URL=http://localhost:3000
ADMIN_SETUP_TOKEN=ADMIN-CONTA`;
    fs.writeFileSync(path.join(DIST_DIR, '.env'), envContent);

    // 6. Bundle Node.js
    const NODE_EXE = path.join(ROOT_DIR, 'node.exe');
    if (fs.existsSync(NODE_EXE)) {
        console.log('📦 Bundling Node.js Executable...');
        fs.copyFileSync(NODE_EXE, path.join(DIST_DIR, 'node.exe'));
    } else {
        console.warn('⚠️ node.exe not found in root! User must have Node installed.');
    }

    // 7. Bundle Prisma CLI (Dependencies)
    console.log('📦 Bundling Prisma Dependencies...');
    const srcNodeModules = path.join(ROOT_DIR, 'node_modules');
    const dstNodeModules = path.join(DIST_DIR, 'node_modules');

    // Standalone usually brings what it needs, but we need 'prisma' CLI for migrations
    if (fs.existsSync(path.join(srcNodeModules, 'prisma'))) {
        copyRecursiveSync(path.join(srcNodeModules, 'prisma'), path.join(dstNodeModules, 'prisma'));
    }
    if (fs.existsSync(path.join(srcNodeModules, '@prisma'))) {
        copyRecursiveSync(path.join(srcNodeModules, '@prisma'), path.join(dstNodeModules, '@prisma'));
    }

    // 8. Create Scripts
    console.log('📜 Creating Startup Scripts...');

    // A. INICIAR_SISTEMA.bat (Robust)
    const initScript = `@echo off
title KIASOFT - INICIANDO...
cls
echo [1/3] Verificando ambiente...
cd /d "%~dp0"
if not exist node.exe ( echo [INFO] Usando Node do sistema... )

echo [2/3] Verificando Banco de Dados...
if exist node.exe ( node.exe scripts/migrate-db.js ) else ( node scripts/migrate-db.js )

echo [3/3] Iniciando Servidor...
if exist Kiasoft.vbs (
    start "" Kiasoft.vbs
    echo [SUCESSO] Sistema iniciado em segundo plano!
) else (
    echo [ERRO] Inicializador nao encontrado.
    pause
)`;
    fs.writeFileSync(path.join(DIST_DIR, 'INICIAR_SISTEMA.bat'), initScript);

    // B. PARAR_SISTEMA.bat
    fs.writeFileSync(path.join(DIST_DIR, 'PARAR_SISTEMA.bat'), `@echo off\ntaskkill /f /im node.exe\necho Sistema Parado.`);

    // C. Kiasoft.vbs (Silent Launcher)
    const vbsScript = `Set WshShell = CreateObject("WScript.Shell")
WshShell.Run chr(34) & "server_runner.bat" & chr(34), 0, False
WScript.Sleep 5000
WshShell.Run "http://localhost:3000"
Set WshShell = Nothing`;
    fs.writeFileSync(path.join(DIST_DIR, 'Kiasoft.vbs'), vbsScript);

    // D. server_runner.bat (Internal)
    const runnerScript = `@echo off
cd /d "%~dp0"
if exist node.exe ( node.exe server.js ) else ( node server.js )`;
    fs.writeFileSync(path.join(DIST_DIR, 'server_runner.bat'), runnerScript);

    // E. migrate-db.js (Root aware)
    const scriptsDir = path.join(DIST_DIR, 'scripts');
    if (!fs.existsSync(scriptsDir)) fs.mkdirSync(scriptsDir);

    const migrateScript = `const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// LOOK IN ROOT
const DB_PATH = path.join(process.cwd(), 'dev.db');
const PRISMA_CLI = path.join(process.cwd(), 'node_modules', 'prisma', 'build', 'index.js');
const NODE_EXE = fs.existsSync(path.join(process.cwd(), 'node.exe')) ? 'node.exe' : 'node';

async function main() {
    console.log('🔍 Checking for database: dev.db');
    // We assume if dev.db exists, user provided it. 
    // If not, our build process should have provided a clean one.
    
    // Just run deploy to ensure schema match
    try {
        if(fs.existsSync(PRISMA_CLI)) {
             execSync(\`"\${NODE_EXE}" "\${PRISMA_CLI}" migrate deploy\`, { stdio: 'inherit', cwd: process.cwd(), env: { ...process.env, DATABASE_URL: "file:dev.db" } });
        }
    } catch(e) { console.error('Migration Warning:', e.message); }
}
main();`;
    fs.writeFileSync(path.join(scriptsDir, 'migrate-db.js'), migrateScript);

    // F. Create Shortcut
    const shortcutJs = `
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');
const rootDir = path.resolve(__dirname, '..');
const vbsTarget = path.join(rootDir, 'Kiasoft.vbs');
const iconPath = path.join(rootDir, 'public', 'app-icon.ico');
const desktop = path.join(process.env.USERPROFILE, 'Desktop', 'Kiasoft Gestão.lnk');
const psScript = \`
$s=(New-Object -COM WScript.Shell).CreateShortcut('\${desktop}');
$s.TargetPath='\${vbsTarget}';
$s.WorkingDirectory='\${rootDir}';
$s.IconLocation='\${iconPath}';
$s.Save()\`;
const temp = path.join(process.env.TEMP, \`ks_\${Date.now()}.ps1\`);
fs.writeFileSync(temp, psScript);
execSync(\`powershell -ExecutionPolicy Bypass -File "\${temp}"\`);
if(fs.existsSync(temp)) fs.unlinkSync(temp);
console.log('Shortcut created!');
`;
    fs.writeFileSync(path.join(scriptsDir, 'create-shortcut.js'), shortcutJs);
    fs.writeFileSync(path.join(DIST_DIR, 'criar_atalho.bat'), `@echo off\nif exist node.exe ( node.exe scripts/create-shortcut.js ) else ( node scripts/create-shortcut.js )\npause`);


    // 9. CLEANUP JUNK
    console.log('🧹 Final Polish...');
    const junk = ['tsconfig.json', 'tailwind.config.js', 'postcss.config.js', 'eslint.config.mjs'];
    junk.forEach(f => {
        if (fs.existsSync(path.join(DIST_DIR, f))) fs.unlinkSync(path.join(DIST_DIR, f));
    });

    console.log('✅✅ DISTRIBUTION READY FOR CLIENT! ✅✅');
    console.log(`Path: ${DIST_DIR}`);
}

main();
