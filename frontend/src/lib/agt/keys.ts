
import { generateKeyPairSync } from 'crypto';
import fs from 'fs';
import path from 'path';

const KEYS_DIR = path.join(process.cwd(), 'secure', 'keys');

function ensureKeysDir() {
    if (!fs.existsSync(KEYS_DIR)) {
        fs.mkdirSync(KEYS_DIR, { recursive: true });
    }
}

export function getPrivateSigningKey(): string {
    ensureKeysDir();
    const keyPath = path.join(KEYS_DIR, 'private.pem');

    if (!fs.existsSync(keyPath)) {
        // Generate new if not exists (DEV MODE helper, strictly in prod should be imported)
        console.log('Generating new RSA keys for signing...');
        const { privateKey, publicKey } = generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
        });

        fs.writeFileSync(keyPath, privateKey);
        fs.writeFileSync(path.join(KEYS_DIR, 'public.pem'), publicKey);
    }

    return fs.readFileSync(keyPath, 'utf-8');
}

export function getPublicSigningKey(): string {
    ensureKeysDir();
    const keyPath = path.join(KEYS_DIR, 'public.pem');
    if (!fs.existsSync(keyPath)) {
        getPrivateSigningKey(); // Triggers generation
    }
    return fs.readFileSync(keyPath, 'utf-8');
}
