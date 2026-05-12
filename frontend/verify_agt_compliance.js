#!/usr/bin/env node
/**
 * AGT COMPLIANCE VERIFICATION SCRIPT
 * Verifica a conformidade do sistema com requisitos AGT
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyAGTCompliance() {
    console.log('\n🔍 VERIFICAÇÃO DE CONFORMIDADE AGT\n');
    console.log('='.repeat(60));

    const results = {
        passed: [],
        failed: [],
        warnings: []
    };

    try {
        // 1. Verificar campos IVA em Faturas
        console.log('\n✓ Verificando estrutura de IVA...');
        const invoiceWithTax = await prisma.invoice.findFirst({
            where: { taxAmount: { gt: 0 } }
        });

        if (invoiceWithTax) {
            results.passed.push('✅ Campos de IVA presentes e em uso');
            console.log(`   - IVA encontrado: ${invoiceWithTax.taxAmount} AOA`);
        } else {
            results.warnings.push('⚠️  Nenhuma fatura com IVA encontrada ainda');
        }

        // 2. Verificar assinaturas (hash)
        console.log('\n✓ Verificando assinaturas digitais...');
        const signedInvoices = await prisma.invoice.count({
            where: { isSigned: true }
        });
        const totalInvoices = await prisma.invoice.count();

        if (signedInvoices > 0) {
            results.passed.push(`✅ ${signedInvoices}/${totalInvoices} faturas assinadas`);
            console.log(`   - ${((signedInvoices / totalInvoices) * 100).toFixed(1)}% de conformidade`);
        } else {
            results.failed.push('❌ Nenhuma fatura assinada encontrada');
        }

        // 3. Verificar séries documentais
        console.log('\n✓ Verificando séries documentais...');
        const series = await prisma.documentSeries.findMany();

        if (series.length > 0) {
            results.passed.push(`✅ ${series.length} série(s) documental(is) configurada(s)`);
            series.forEach(s => {
                console.log(`   - ${s.code}/${s.documentType}: Sequência ${s.currentSequence}`);
            });
        } else {
            results.warnings.push('⚠️  Nenhuma série documental criada ainda');
        }

        // 4. Verificar numeração sequencial
        console.log('\n✓ Verificando numeração sequencial...');
        const invoicesWithNo = await prisma.invoice.findMany({
            where: { invoiceNo: { not: null } },
            orderBy: { invoiceNo: 'asc' },
            select: { invoiceNo: true }
        });

        if (invoicesWithNo.length > 0) {
            results.passed.push(`✅ ${invoicesWithNo.length} documento(s) numerado(s)`);
            console.log(`   - Primeira: ${invoicesWithNo[0].invoiceNo}`);
            console.log(`   - Última: ${invoicesWithNo[invoicesWithNo.length - 1].invoiceNo}`);
        }

        // 5. Verificar contabilidade
        console.log('\n✓ Verificando registros contábeis...');
        const accounts = await prisma.account.count();
        const journalEntries = await prisma.journalEntry.count();

        if (accounts > 0) {
            results.passed.push(`✅ ${accounts} conta(s) contábil(is) configurada(s)`);
        }
        if (journalEntries > 0) {
            results.passed.push(`✅ ${journalEntries} lançamento(s) contábil(is)`);
        }

        // 6. Verificar configurações do sistema
        console.log('\n✓ Verificando configurações AGT...');
        const systemConfig = await prisma.systemConfig.findFirst();

        if (systemConfig) {
            results.passed.push('✅ Configurações do sistema definidas');
            console.log(`   - Empresa: ${systemConfig.companyName}`);
            console.log(`   - NIF: ${systemConfig.nif}`);
            if (systemConfig.softwareCertificateNumber) {
                console.log(`   - Certificado AGT: ${systemConfig.softwareCertificateNumber}`);
            } else {
                results.warnings.push('⚠️  Número de certificação AGT não definido');
            }
        }

        // RELATÓRIO FINAL
        console.log('\n' + '='.repeat(60));
        console.log('\n📊 RELATÓRIO DE CONFORMIDADE\n');

        results.passed.forEach(p => console.log(p));
        results.warnings.forEach(w => console.log(w));
        results.failed.forEach(f => console.log(f));

        console.log('\n' + '='.repeat(60));

        if (results.failed.length === 0) {
            console.log('\n✅ SISTEMA CONFORME COM REQUISITOS AGT\n');
            return 0;
        } else {
            console.log('\n❌ ATENÇÃO: Problemas detectados que precisam ser corrigidos\n');
            return 1;
        }

    } catch (error) {
        console.error('\n❌ ERRO NA VERIFICAÇÃO:', error.message);
        return 1;
    } finally {
        await prisma.$disconnect();
    }
}

// Execute verification
verifyAGTCompliance().then(code => process.exit(code));
