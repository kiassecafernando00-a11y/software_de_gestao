const { createServer } = require('https');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.NEXT_PUBLIC_SERVER_IP || '192.168.8.158';
const port = parseInt(process.env.PORT || '3000', 10);

// Load SSL certificates
const keyPath = path.join(__dirname, 'localhost-key.pem');
const certPath = path.join(__dirname, 'localhost-cert.pem');

// Check if certificates exist
if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
    console.error('❌ SSL certificates not found!');
    console.log('');
    console.log('📋 Run this command first:');
    console.log('   node generate-cert.js');
    console.log('');
    console.log('Or use HTTP mode:');
    console.log('   npm run dev:http');
    process.exit(1);
}

const httpsOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
};

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    createServer(httpsOptions, async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            await handle(req, res, parsedUrl);
        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('internal server error');
        }
    })
        .once('error', (err) => {
            console.error(err);
            process.exit(1);
        })
        .listen(port, hostname, () => {
            console.log('');
            console.log('🔐 HTTPS Server Started!');
            console.log('');
            console.log(`   Local:   https://localhost:${port}`);
            console.log(`   Network: https://${hostname}:${port}`);
            console.log('');
            console.log('⚠️  Self-signed certificate - browsers will show warning');
            console.log('   Click "Advanced" → "Continue" to proceed');
            console.log('');
            console.log('✅ Service Workers: ENABLED');
            console.log('✅ Offline Mode: ENABLED');
            console.log('');
        });
});
