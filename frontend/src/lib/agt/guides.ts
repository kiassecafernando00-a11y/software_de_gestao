
import { createSign } from 'crypto';
import { getPrivateSigningKey } from './keys';

interface GuideData {
    guideDate: Date;
    systemEntryDate: Date;
    guideNo: string; // GT 2024/1
    previousHash: string;
}

export function signTransportGuide(data: GuideData) {
    const { guideDate, systemEntryDate, guideNo, previousHash } = data;

    // 1. Format GuideDate (YYYY-MM-DD)
    const dateStr = guideDate.toISOString().split('T')[0];

    // 2. Format SystemEntryDate (YYYY-MM-DDTHH:mm:ss)
    const systemDateStr = systemEntryDate.toISOString().split('.')[0];

    // 3. GrossTotal is not always required for GT sign-text in some sub-versions, 
    // but we use a constant if not applicable or 0.00 to maintain the pattern.
    const totalStr = "0.00";

    if (!guideNo) throw new Error("Guide No is required for signing");

    // AGT Plain Text Format for GT: 
    // DataGuia;DataGravação;NºGuia;ValorTotal;HashAnterior
    const plainText = `${dateStr};${systemDateStr};${guideNo};${totalStr};${previousHash}`;

    // Sign with RSA-SHA1 (AGT Requirement)
    const sign = createSign('SHA1');
    sign.update(plainText);
    sign.end();

    const privateKey = getPrivateSigningKey();
    const signature = sign.sign(privateKey, 'base64');

    return {
        plainText,
        hash: signature,
        shortHash: `${signature[0]}${signature[10]}${signature[20]}${signature[30]}`,
        keyVersion: "1"
    };
}
