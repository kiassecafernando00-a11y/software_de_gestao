
import { createHmac } from 'crypto';

// --- CONFIGURATION COPY ---
// MUST MATCH src/lib/license.ts
const MASTER_KEY = 'MUNDO_CRIAT_OFFICIAL_KEY_2025';

function generateActivationKey(machineId: string, durationCode: string = '1Y'): string {
    const payload = `${machineId}-${durationCode}`;

    const signature = createHmac('sha256', MASTER_KEY)
        .update(payload)
        .digest('hex')
        .substring(0, 8)
        .toUpperCase();

    return `KEY-${durationCode}-${signature}`;
}

const args = process.argv.slice(2);

if (args.length < 1) {
    console.error('Usage: npx tsx scripts/generate-license.ts <MACHINE_ID> [DURATION]');
    console.error('Example: npx tsx scripts/generate-license.ts 1A2B-3C4D 1Y');
    process.exit(1);
}

const machineId = args[0];
const duration = args[1] || '1Y';

const key = generateActivationKey(machineId, duration);

console.log(`\nGenerating license for Machine ID: ${machineId}`);
console.log(`Duration: ${duration}`);
console.log(`\nLICENSE KEY: \x1b[32m${key}\x1b[0m\n`);
