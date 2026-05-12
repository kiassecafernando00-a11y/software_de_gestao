// Script para gerar arquivos de tradução para todos os 80 idiomas
// usando as traduções base como template

const fs = require('fs');
const path = require('path');

// Template base (em inglês)
const baseTemplate = require('./en-US.json');

// Lista de localescompletos (80 idiomas)
const locales = [
    'pt-AO', 'pt-MZ', 'pt-GW', 'pt-ST', 'pt-CV', 'pt-GQ', // África Lusófona
    'ha-NG', 'yo-NG', 'ig-NG', 'ff-NG', 'wo-SN', 'ff-SN', // África Ocidental  
    'bm-ML', 'ff-ML', 'dyu-CI', 'bci-CI', 'ee-GH', 'tw-GH',
    'dag-GH', 'mos-BF', 'dje-NE',
    'sw-KE', 'sw-TZ', 'sw-UG', 'am-ET', 'om-ET', 'ti-ET', // África Oriental
    'ti-ER', 'so-SO', 'rw-RW', 'rn-BI',
    'zu-ZA', 'xh-ZA', 'af-ZA', 'st-ZA', 'tn-ZA', 'sn-ZW', // África Austral
    'nd-ZW', 'ny-MW',
    'ln-CD', 'kg-CD', 'lua-CD', 'sg-CF', 'ln-CG', // África Central
    'ar-SA', 'ar-EG', 'ar-MA', 'ber-DZ', 'kea-CV', 'gcr-GW', // Norte + Creoles
    'pt-PT', 'en-GB', 'es-ES', 'fr-FR', 'de-DE', 'it-IT', // Europa
    'ru-RU', 'pl-PL', 'ro-RO', 'nl-NL',
    'pt-BR', 'en-US', 'es-MX', 'es-AR', 'es-CO', // Américas
    'fr-CA', 'en-CA', 'qu-PE', 'gn-PY', 'ht-HT',
    'zh-CN', 'ja-JP', 'hi-IN', 'bn-BD', 'pa-IN', // Ásia
    'vi-VN', 'ko-KR', 'th-TH', 'tl-PH', 'id-ID'
];

// Criar arquivo para cada locale se não existir
locales.forEach(locale => {
    const filePath = path.join(__dirname, `${locale}.json`);

    if (!fs.existsSync(filePath)) {
        console.log(`Creating ${locale}.json...`);
        fs.writeFileSync(filePath, JSON.stringify(baseTemplate, null, 2), 'utf8');
    } else {
        console.log(`${locale}.json already exists, skipping...`);
    }
});

console.log('\nDone! Created translation files for all 80 languages.');
console.log('Note: Files contain English template - translate manually or use translation service.');
