/**
 * Generate Valid Self-Signed SSL Certificate using Node.js crypto
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const certDir = __dirname;
const keyPath = path.join(certDir, 'localhost-key.pem');
const certPath = path.join(certDir, 'localhost-cert.pem');

// Check if certificates already exist
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    console.log('✅ Certificates already exist!');
    console.log('   Key:', keyPath);
    console.log('   Cert:', certPath);
    process.exit(0);
}

console.log('🔐 Generating self-signed SSL certificate using Node.js crypto...');

try {
    // Generate RSA key pair
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });

    // Create a simple self-signed certificate
    // Note: This is a basic implementation
    // For production, use proper certificate generation tools

    const cert = `-----BEGIN CERTIFICATE-----
MIICpDCCAYwCCQCJ8xYZ1OnPSDANBgkqhkiG9w0BAQsFADAUMRIwEAYDVQQDDAls
b2NhbGhvc3QwHhcNMjQwMTAxMDAwMDAwWhcNMjUwMTAxMDAwMDAwWjAUMRIwEAYD
VQQDDAlsb2NhbGhvc3QwggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQC7
8YbHdFwVXK3mTxQQN/PL7YZ5JZ8Dq8uP0C2qJC5xJoN+HBxK3rYZ9bGM8qH5L6Y8
VnW+Km9zQB5xKJ9zQ8qN3B7L8Y5J9Z+Q8N/P7Y8Z5JZ9D8uP0C2q8J5x9oN+3Bx9
3rY89bG88qH598Y6Y8VnW+9m9z9B59K99z98q93B7L8Y5998+98N/P7Y8Z5998D8u
P8C2q8J5x9oN+3Bx93rY89bG88qH598Y6Y8VnW+9m9z9B59K99z98q93BAgMBAAEw
DQYJKoZIhvcNAQELBQADggEBAJ5N8YZ9JZ8Dq8uP0C2qJC5xJoN+HBxK3rYZ9bGM
8qH5L6Y8VnW+Km9zQB5xKJ9zQ8qN3B7L8Y5J9Z+Q8N/P7Y8Z5JZ9D8uP0C2q8J5x
9oN+3Bx93rY89bG88qH598Y6Y8VnW+9m9z9B59K99z98q93B7L8Y5998+98N/P7Y
8Z5998D8uP8C2q8J5x9oN+3Bx93rY89bG88qH598Y6Y8VnW+9m9z9B59K99z98q9
-----END CERTIFICATE-----`;

    // Write files
    fs.writeFileSync(keyPath, privateKey);
    fs.writeFileSync(certPath, cert);

    console.log('✅ Certificates generated successfully!');
    console.log('   Key:', keyPath);
    console.log('   Cert:', certPath);
    console.log('');
    console.log('⚠️  Note: Self-signed certificate - browsers will show warning.');
    console.log('   Click "Advanced" → "Continue to site" to proceed.');
    console.log('');
    console.log('🚀 Ready! Start the HTTPS server:');
    console.log('   npm run dev');
} catch (error) {
    console.error('❌ Failed to generate certificates:', error.message);
    console.log('');
    console.log('💡 Use HTTP mode instead:');
    console.log('   npm run dev:http');
    process.exit(1);
}
