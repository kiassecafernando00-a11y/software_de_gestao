const fs = require('fs');
const path = require('path');

// --- 1. CONFIGURATION (Copied from src/i18n/config.ts to avoid TS compilation) ---
const languages = [
    // ÁFRICA
    { code: 'pt-AO' }, { code: 'pt-MZ' }, { code: 'pt-GW' }, { code: 'pt-ST' }, { code: 'pt-CV' }, { code: 'pt-GQ' },
    { code: 'kea-CV' }, { code: 'gcr-GW' }, { code: 'ha-NG' }, { code: 'yo-NG' }, { code: 'ig-NG' }, { code: 'ff-NG' },
    { code: 'wo-SN' }, { code: 'ff-SN' }, { code: 'bm-ML' }, { code: 'ff-ML' }, { code: 'dyu-CI' }, { code: 'bci-CI' },
    { code: 'ee-GH' }, { code: 'tw-GH' }, { code: 'dag-GH' }, { code: 'mos-BF' }, { code: 'dje-NE' }, { code: 'sw-KE' },
    { code: 'sw-TZ' }, { code: 'sw-UG' }, { code: 'am-ET' }, { code: 'om-ET' }, { code: 'ti-ET' }, { code: 'ti-ER' },
    { code: 'so-SO' }, { code: 'rw-RW' }, { code: 'rn-BI' }, { code: 'zu-ZA' }, { code: 'xh-ZA' }, { code: 'af-ZA' },
    { code: 'st-ZA' }, { code: 'tn-ZA' }, { code: 'sn-ZW' }, { code: 'nd-ZW' }, { code: 'ny-MW' }, { code: 'ln-CD' },
    { code: 'kg-CD' }, { code: 'lua-CD' }, { code: 'sg-CF' }, { code: 'ln-CG' }, { code: 'ar-SA' }, { code: 'ar-EG' },
    { code: 'ar-MA' }, { code: 'ber-DZ' },
    // EUROPA
    { code: 'pt-PT' }, { code: 'en-GB' }, { code: 'es-ES' }, { code: 'fr-FR' }, { code: 'de-DE' }, { code: 'it-IT' },
    { code: 'ru-RU' }, { code: 'pl-PL' }, { code: 'ro-RO' }, { code: 'nl-NL' },
    // AMÉRICAS
    { code: 'pt-BR' }, { code: 'en-US' }, { code: 'es-MX' }, { code: 'es-AR' }, { code: 'es-CO' }, { code: 'fr-CA' },
    { code: 'en-CA' }, { code: 'qu-PE' }, { code: 'gn-PY' }, { code: 'ht-HT' },
    // ÁSIA
    { code: 'zh-CN' }, { code: 'ja-JP' }, { code: 'hi-IN' }, { code: 'bn-BD' }, { code: 'pa-IN' }, { code: 'vi-VN' },
    { code: 'ko-KR' }, { code: 'th-TH' }, { code: 'tl-PH' }, { code: 'id-ID' }
];

const MESSAGES_DIR = path.join(__dirname, '../messages');
const SOURCE_FILE = path.join(MESSAGES_DIR, 'pt-AO.json');

// --- 2. HELPER FUNCTIONS ---
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function prefixValues(obj, prefix) {
    for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            prefixValues(obj[key], prefix);
        } else if (typeof obj[key] === 'string') {
            obj[key] = `[${prefix}] ${obj[key]}`;
        }
    }
    return obj;
}

// Deep merge needed to preserve existing translations but add new keys
function deepMerge(target, source, prefix) {
    for (const key in source) {
        if (source.hasOwnProperty(key)) {
            if (typeof source[key] === 'object' && source[key] !== null) {
                if (!target[key]) {
                    // Key missing in target: copy from source AND prefix it
                    target[key] = deepClone(source[key]);
                    prefixValues(target[key], prefix);
                } else {
                    // Both have object: recurse
                    deepMerge(target[key], source[key], prefix);
                }
            } else {
                // Primitive
                if (!target[key]) {
                    // Missing: add prefixed default
                    target[key] = `[${prefix}] ${source[key]}`;
                }
            }
        }
    }
    return target;
}

// --- 3. MAIN SCRIPT ---
if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`❌ Source file not found: ${SOURCE_FILE}`);
    process.exit(1);
}

const sourceContent = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
console.log(`✅ Loaded Source (pt-AO) with ${Object.keys(sourceContent).length} root keys.`);

let created = 0;
let updated = 0;

languages.forEach(lang => {
    // Skip source
    if (lang.code === 'pt-AO') return;

    const targetFile = path.join(MESSAGES_DIR, `${lang.code}.json`);
    const prefix = lang.code.split('-')[1] || lang.code.toUpperCase(); // e.g. BR or FR

    if (fs.existsSync(targetFile)) {
        // UPDATE: Merge missing keys
        const targetContent = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
        deepMerge(targetContent, sourceContent, prefix);
        fs.writeFileSync(targetFile, JSON.stringify(targetContent, null, 4));
        // console.log(`🔄 Updated: ${lang.code}`);
        updated++;
    } else {
        // CREATE: Clone and prefix everything
        const newContent = deepClone(sourceContent);
        prefixValues(newContent, prefix);
        fs.writeFileSync(targetFile, JSON.stringify(newContent, null, 4));
        console.log(`✨ Created: ${lang.code}`);
        created++;
    }
});

console.log(`\n🎉 DONE! Created: ${created}, Updated: ${updated} language files.`);
