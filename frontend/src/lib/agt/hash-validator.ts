/**
 * AGT COMPLIANCE: Hash Chain Validator
 * 
 * Validates the integrity of the document chain by verifying:
 * 1. Each document's hash is computed correctly
 * 2. The chain of hashes is unbroken (each hash references previous)
 * 3. No gaps in sequential numbering
 */

import { prisma } from '@/lib/prisma';
import { signInvoice } from './signature';

export interface HashValidationResult {
    isValid: boolean;
    totalDocuments: number;
    errors: string[];
    warnings: string[];
}

/**
 * Validates the entire hash chain for a document series
 */
export async function validateHashChain(seriesId: string): Promise<HashValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Fetch all invoices in this series, ordered by sequence
    const invoices = await prisma.invoice.findMany({
        where: { seriesId, isSigned: true },
        orderBy: { invoiceNo: 'asc' }, // Assumes invoiceNo is sequential
        include: { items: true }
    });

    if (invoices.length === 0) {
        warnings.push('Nenhum documento encontrado para validação.');
        return { isValid: true, totalDocuments: 0, errors, warnings };
    }

    let previousHash = '';

    for (let i = 0; i < invoices.length; i++) {
        const invoice = invoices[i];

        // 1. Check if previousHash matches
        if (invoice.previousHash !== previousHash) {
            errors.push(
                `Documento ${invoice.invoiceNo}: Hash anterior inválido. ` +
                `Esperado: "${previousHash}", Encontrado: "${invoice.previousHash}"`
            );
        }

        // 2. Re-compute hash and validate
        const recomputedHash = signInvoice({
            invoiceDate: new Date(invoice.date),
            systemEntryDate: new Date(invoice.systemEntryDate),
            invoiceNo: invoice.invoiceNo!,
            grossTotal: invoice.total,
            previousHash: invoice.previousHash || ''
        });

        if (recomputedHash.hash !== invoice.hash) {
            errors.push(
                `Documento ${invoice.invoiceNo}: Hash corrompido. ` +
                `Esperado: "${recomputedHash.hash.substring(0, 20)}...", ` +
                `Encontrado: "${invoice.hash?.substring(0, 20)}..."`
            );
        }

        // 3. Check for sequence gaps (optional, depends on numbering scheme)
        if (i > 0) {
            const prevInvoice = invoices[i - 1];
            const prevNum = extractSequenceNumber(prevInvoice.invoiceNo!);
            const currNum = extractSequenceNumber(invoice.invoiceNo!);

            if (currNum !== prevNum + 1) {
                warnings.push(
                    `Possível salto de numeração: ${prevInvoice.invoiceNo} → ${invoice.invoiceNo}`
                );
            }
        }

        previousHash = invoice.hash || '';
    }

    return {
        isValid: errors.length === 0,
        totalDocuments: invoices.length,
        errors,
        warnings
    };
}

/**
 * Extracts sequence number from invoice number (e.g. "FT 2024/123" → 123)
 */
function extractSequenceNumber(invoiceNo: string): number {
    const match = invoiceNo.match(/\/(\d+)$/);
    return match ? parseInt(match[1]) : 0;
}

/**
 * Validates a single invoice hash without checking the chain
 */
export function validateSingleHash(invoice: {
    invoiceNo: string;
    date: Date;
    systemEntryDate: Date;
    total: number;
    previousHash: string;
    hash: string;
}): { isValid: boolean; computedHash: string } {
    const computed = signInvoice({
        invoiceDate: invoice.date,
        systemEntryDate: invoice.systemEntryDate,
        invoiceNo: invoice.invoiceNo,
        grossTotal: invoice.total,
        previousHash: invoice.previousHash
    });

    return {
        isValid: computed.hash === invoice.hash,
        computedHash: computed.hash
    };
}
