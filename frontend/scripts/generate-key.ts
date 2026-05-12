import { createHash } from 'crypto';

const LICENSE_SECRET = 'kiasoft-offline-secret-key-2025';
const machineId = '3cb8eacfe14c0bf413b0e0b3fd79ef7bb7bea8b9df76fb8738f20958cb99223e';

function generateLicenseKey(id: string): string {
    return createHash('sha256')
        .update(id + LICENSE_SECRET)
        .digest('hex')
        .substring(0, 16)
        .toUpperCase()
        .match(/.{1,4}/g)?.join('-') || '';
}

console.log('Machine ID:', machineId);
console.log('License Key:', generateLicenseKey(machineId));
