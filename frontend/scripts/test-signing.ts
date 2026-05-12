
import { signInvoice } from '../src/lib/agt/signature';
import { getPublicSigningKey, getPrivateSigningKey } from '../src/lib/agt/keys';
import crypto from 'crypto';

console.log("--- TESTING AGT SIGNATURE ENGINE ---");

try {
    // 1. Test Key Loading / Generation
    console.log("1. Loading Keys...");
    const priv = getPrivateSigningKey();
    const pub = getPublicSigningKey();
    console.log("   ✅ Private Key loaded (" + priv.length + " bytes)");
    console.log("   ✅ Public Key loaded (" + pub.length + " bytes)");

    // 2. Test Signing
    console.log("2. Testing Signature...");
    const mockInvoice = {
        invoiceDate: new Date(),
        systemEntryDate: new Date(),
        invoiceNo: 'FT 2024/1',
        grossTotal: 1000.00,
        previousHash: ''
    };

    const result = signInvoice(mockInvoice);
    console.log("   Plain text: " + result.plainText);
    console.log("   Signature: " + result.hash.substring(0, 50) + "...");

    // 3. Verify Signature
    console.log("3. Verifying Signature...");
    const verifier = crypto.createVerify('SHA1');
    verifier.update(result.plainText);
    const isValid = verifier.verify(pub, result.hash, 'base64');

    if (isValid) {
        console.log("   ✅ SIGNATURE VALID! (RSA-SHA1 verified)");
    } else {
        console.error("   ❌ SIGNATURE INVALID!");
        process.exit(1);
    }

} catch (e) {
    console.error("❌ ERROR:", e);
    process.exit(1);
}
