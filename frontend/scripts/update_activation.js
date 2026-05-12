
const { execSync } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

async function main() {
  const root = path.resolve(__dirname, '..');
  const distDir = path.join(root, 'Pasta_Ativacao');
  const standaloneDir = path.join(root, '.next', 'standalone');
  const staticSrc = path.join(root, '.next', 'static');
  const publicSrc = path.join(root, 'public');

  console.log('🚧 Starting System Update...');
  console.log('📍 Root:', root);
  console.log('📍 Dist:', distDir);

  // 1. Build
  if (process.argv.includes('--no-build')) {
    console.log('\n⏩ Skipping Build step...');
  } else {
    console.log('\n🔨 Running Build (this may take a while)...');
    try {
      execSync('npm run build', { stdio: 'inherit', cwd: root });
    } catch (e) {
      console.error('❌ Build failed!');
      process.exit(1);
    }
  }

  // 2. Clear old folders in Dist
  console.log('\n🧹 Cleaning old files in Pasta_Ativacao...');
  try {
    fs.removeSync(path.join(distDir, '.next'));
  } catch (e) {
    console.warn('⚠️  Could not remove .next folder (might be open or locked). Attempting to overwrite...');
  }

  try {
    fs.removeSync(path.join(distDir, 'node_modules'));
  } catch (e) {
    console.warn('⚠️  Could not remove node_modules (might be open or locked). Attempting to overwrite...');
  }
  // Note: We don't delete public to avoid losing custom files if any, but we overwrite.
  // Actually, better to clean public too if we want exact mirror, but let's just copy over.

  // 3. Copy Standalone files
  console.log('\n📦 Copying standalone files...');
  // Use dereference: true to copy symlink contents instead of links (fixes Windows EPERM)
  fs.copySync(path.join(standaloneDir, 'node_modules'), path.join(distDir, 'node_modules'), { dereference: true });
  fs.copySync(path.join(standaloneDir, '.next'), path.join(distDir, '.next'), { dereference: true });

  // 4. Copy Static files (Next.js standalone requirement to putting .next/static)
  // Ensure destination exists: Pasta_Ativacao/.next/static
  console.log('📦 Copying static assets...');
  fs.ensureDirSync(path.join(distDir, '.next', 'static'));
  fs.copySync(staticSrc, path.join(distDir, '.next', 'static'), { dereference: true });

  // 5. Copy Public folder
  console.log('📦 Copying public folder...');
  fs.copySync(publicSrc, path.join(distDir, 'public'), { dereference: true });

  // 6. Handle server.js Custom Logic
  console.log('\n⚙️  Updating server.js with custom launcher logic...');
  const newServerPath = path.join(standaloneDir, 'server.js');
  let newServerContent = fs.readFileSync(newServerPath, 'utf8');

  const customHeader = `
console.log("==================================================");
console.log("🚀 Kiasoft Server Starting...");
console.log("📂 CWD:", process.cwd());
// Force load env from current dir if not loaded
const _fs = require('fs');
const _path = require('path');
const dotenv = _path.resolve(process.cwd(), '.env');
if (_fs.existsSync(dotenv)) {
  console.log("📄 Loading .env from:", dotenv);
  require('fs').readFileSync(dotenv, 'utf-8').split('\\n').forEach(line => {
    const [key, val] = line.split('=');
    if (key && val) process.env[key.trim()] = val.trim().replace(/"/g, '');
  });
}

// We know the DB must be in /prisma/dev.db relative to CWD
const dbAbsolutePath = _path.join(process.cwd(), 'prisma', 'dev.db');

// Check if it exists for debugging
if (_fs.existsSync(dbAbsolutePath)) {
  console.log("✅ Found Database at:", dbAbsolutePath);
} else {
  console.log("⚠️  WARNING: Database NOT found at:", dbAbsolutePath);
}

// FORCE OVERRIDE process.env
// This ensures Prisma works even if .env is missing or wrong
process.env.DATABASE_URL = \`file:\${dbAbsolutePath}\`;

console.log("🗄️  FORCED DATABASE_URL:", process.env.DATABASE_URL);
console.log("==================================================");
`;

  // Prepend header
  const finalServerContent = customHeader + newServerContent;
  fs.writeFileSync(path.join(distDir, 'server.js'), finalServerContent);

  console.log('\n✅ Pasta_Ativacao updated successfully!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
