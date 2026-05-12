
import { createSign } from 'crypto';
import { getPrivateSigningKey } from './keys';

interface InvoiceData {
    invoiceDate: Date;
    systemEntryDate: Date;
    invoiceNo: string; // FT 2024/1
    grossTotal: number;
    previousHash: string;
}

export function signInvoice(data: InvoiceData) {
    const { invoiceDate, systemEntryDate, invoiceNo, grossTotal, previousHash } = data;

    // 1. Format InvoiceDate (YYYY-MM-DD)
    const dateStr = invoiceDate.toISOString().split('T')[0];

    // 2. Format SystemEntryDate (YYYY-MM-DDTHH:mm:ss)
    // IMPORTANT: AGT requires strictly this format. .toISOString() returns like 2024-01-01T12:00:00.000Z
    // We must strip milliseconds and Z.
    const systemDateStr = systemEntryDate.toISOString().split('.')[0];

    // 3. GrossTotal (2 decimal places)
    const totalStr = grossTotal.toFixed(2);

    // 4. Input Validation (Sanity Check)
    if (!invoiceNo) throw new Error("Invoice No is required for signing");

    // AGT Plain Text Format: 
    // DataFatura;DataGravação;NºFatura;ValorTotal;HashAnterior
    const plainText = `${dateStr};${systemDateStr};${invoiceNo};${totalStr};${previousHash}`;

    // Sign with RSA-SHA1 (AGT Requirement)
    const sign = createSign('SHA1');
    sign.update(plainText);
    sign.end();

    const privateKey = getPrivateSigningKey();
    const signature = sign.sign(privateKey, 'base64');

    return {
        plainText,
        hash: signature,
        // Short hash for printing (1st, 11th, 21st, 31st characters)
        shortHash: `${signature[0]}${signature[10]}${signature[20]}${signature[30]}`,
        keyVersion: "1" // TODO: Dynamically get from keys.ts if we support rotation
    };
}
