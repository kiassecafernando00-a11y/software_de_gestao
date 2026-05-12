/**
 * SCRIPT DE VALIDAÇÃO DE CONFORMIDADE
 * Verifica integridade do sistema após implementação do Sistema de Integridade Financeira
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Iniciando Validação de Conformidade...\n');

const errors = [];
const warnings = [];
const successes = [];

// ============================================
// 1. VERIFICAR ARQUIVOS CRIADOS
// ============================================

console.log('📁 [1/6] Verificando arquivos criados...');

const requiredFiles = [
    'src/lib/finance/reconciliation.ts',
    'src/lib/finance/cron-jobs.ts',
    'src/app/api/finance/reconcile/route.ts',
    'src/app/api/invoices/[id]/cancel/route.ts',
    'src/app/api/expenses/[id]/cancel/route.ts'
];

requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        successes.push(`✅ ${file} existe`);
    } else {
        errors.push(`❌ ${file} NÃO ENCONTRADO`);
    }
});

// ============================================
// 2. VERIFICAR IMPORTAÇÕES
// ============================================

console.log('📦 [2/6] Verificando importações...');

const reconcileRoutePath = path.join(__dirname, 'src/app/api/finance/reconcile/route.ts');
if (fs.existsSync(reconcileRoutePath)) {
    const content = fs.readFileSync(reconcileRoutePath, 'utf8');

    const requiredImports = [
        "from '@/lib/finance/reconciliation'",
        "from '@/lib/prisma'",
        "from 'next-auth'",
        "from '@/lib/auth'"
    ];

    requiredImports.forEach(imp => {
        if (content.includes(imp)) {
            successes.push(`✅ Import correto: ${imp}`);
        } else {
            warnings.push(`⚠️ Import possivelmente ausente: ${imp}`);
        }
    });
}

// ============================================
// 3. VERIFICAR CONFORMIDADE AGT
// ============================================

console.log('🔐 [3/6] Verificando conformidade AGT...');

const invoiceCancelPath = path.join(__dirname, 'src/app/api/invoices/[id]/cancel/route.ts');
if (fs.existsSync(invoiceCancelPath)) {
    const content = fs.readFileSync(invoiceCancelPath, 'utf8');

    // Verificar se NÃO deleta, mas marca como CANCELLED
    if (content.includes("status: 'CANCELLED'")) {
        successes.push('✅ Faturas marcadas como CANCELLED (não deletadas)');
    } else {
        errors.push('❌ Faturas podem estar sendo deletadas permanentemente!');
    }

    if (content.includes('agtCompliance')) {
        successes.push('✅ Marcação AGT compliance presente');
    } else {
        warnings.push('⚠️ Marcação AGT compliance ausente');
    }

    // Verificar se deleta do BD (ERRO grave)
    if (content.includes('invoice.delete(')) {
        errors.push('❌ CRÍTICO: Código deleta faturas do BD (viola AGT!)');
    } else {
        successes.push('✅ Faturas NÃO são deletadas do BD');
    }
}

// ============================================
// 4. VERIFICAR SCHEMA PRISMA
// ============================================

console.log('🗄️ [4/6] Verificando schema Prisma...');

const schemaPath = path.join(__dirname, 'prisma/schema.prisma');
if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Verificar campos necessários
    const requiredFields = [
        { model: 'Invoice', field: 'status' },
        { model: 'Expense', field: 'status' },
        { model: 'Account', field: 'balance' }
    ];

    requiredFields.forEach(({ model, field }) => {
        const modelRegex = new RegExp(`model\\s+${model}[\\s\\S]*?${field}`, 'm');
        if (modelRegex.test(schema)) {
            successes.push(`✅ ${model}.${field} presente no schema`);
        } else {
            warnings.push(`⚠️ ${model}.${field} pode estar ausente`);
        }
    });

    // Verificar campos AGT opcionais
    if (schema.includes('cancelledAt') && schema.includes('cancelReason')) {
        successes.push('✅ Campos de cancelamento AGT presentes (cancelledAt, cancelReason)');
    } else {
        warnings.push('⚠️ Campos de cancelamento AGT podem estar ausentes');
    }
}

// ============================================
// 5. VERIFICAR DEPENDÊNCIAS
// ============================================

console.log('📦 [5/6] Verificando dependências...');

const packagePath = path.join(__dirname, 'package.json');
if (fs.existsSync(packagePath)) {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

    const requiredDeps = [
        'cron',
        '@prisma/client',
        'next-auth'
    ];

    requiredDeps.forEach(dep => {
        if (pkg.dependencies?.[dep] || pkg.devDependencies?.[dep]) {
            successes.push(`✅ Dependência ${dep} instalada`);
        } else {
            errors.push(`❌ Dependência ${dep} NÃO instalada`);
        }
    });
}

// ============================================
// 6. VERIFICAR SINTAXE TYPESCRIPT
// ============================================

console.log('📝 [6/6] Verificando sintaxe TypeScript básica...');

const tsFiles = [
    'src/lib/finance/reconciliation.ts',
    'src/lib/finance/cron-jobs.ts',
    'src/app/api/finance/reconcile/route.ts'
];

tsFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');

        // Verificações básicas de sintaxe
        const openBraces = (content.match(/{/g) || []).length;
        const closeBraces = (content.match(/}/g) || []).length;

        if (openBraces === closeBraces) {
            successes.push(`✅ ${file}: Chaves balanceadas`);
        } else {
            errors.push(`❌ ${file}: Chaves desbalanceadas (${openBraces} vs ${closeBraces})`);
        }

        // Verificar imports/exports
        if (content.includes('export') || content.includes('export default')) {
            successes.push(`✅ ${file}: Possui exports`);
        } else {
            warnings.push(`⚠️ ${file}: Sem exports visíveis`);
        }
    }
});

// ============================================
// RELATÓRIO FINAL
// ============================================

console.log('\n' + '='.repeat(60));
console.log('📊 RELATÓRIO DE VALIDAÇÃO');
console.log('='.repeat(60) + '\n');

console.log(`✅ Sucessos: ${successes.length}`);
successes.forEach(s => console.log(`   ${s}`));

if (warnings.length > 0) {
    console.log(`\n⚠️  Avisos: ${warnings.length}`);
    warnings.forEach(w => console.log(`   ${w}`));
}

if (errors.length > 0) {
    console.log(`\n❌ Erros Críticos: ${errors.length}`);
    errors.forEach(e => console.log(`   ${e}`));
}

console.log('\n' + '='.repeat(60));

// Status Final
if (errors.length === 0) {
    console.log('\n🎉 VALIDAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('✅ Sistema está conforme e pronto para uso');

    if (warnings.length > 0) {
        console.log(`\n⚠️  Existem ${warnings.length} avisos que podem ser revisados`);
    }

    process.exit(0);
} else {
    console.log('\n❌ VALIDAÇÃO FALHOU!');
    console.log(`${errors.length} erro(s) crítico(s) encontrado(s)`);
    console.log('Por favor, corrija os erros antes de prosseguir');
    process.exit(1);
}
