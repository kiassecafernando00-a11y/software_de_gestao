
import { prisma } from '@/lib/prisma';

export type DocumentType = 'FT' | 'FR' | 'NC' | 'ND' | 'GT' | 'GR' | 'RG' | 'VD';

export class SeriesService {

    /**
     * Get or create the default series for the current year.
     */
    static async getDefaultSeries(type: DocumentType) {
        const year = new Date().getFullYear().toString();
        const code = `${year}`; // Default series is the Year

        let series = await prisma.documentSeries.findUnique({
            where: {
                code_documentType: {
                    code,
                    documentType: type
                }
            }
        });

        if (!series) {
            series = await prisma.documentSeries.create({
                data: {
                    code,
                    documentType: type,
                    currentSequence: 0,
                    isDefault: true,
                    isOpen: true
                }
            });
        }

        return series;
    }

    /**
     * Get the next sequence number for a series.
     * Does NOT increment yet (that happens in transaction).
     */
    static async getNextSequence(seriesId: string) {
        const series = await prisma.documentSeries.findUnique({
            where: { id: seriesId }
        });

        if (!series || !series.isOpen) {
            throw new Error(`Series not found or closed.`);
        }

        return series.currentSequence + 1;
    }

    /**
     * Get the hash of the last signed document in this series.
     * Returns empty string if it's the first document.
     */
    static async getPreviousDocsHash(seriesId: string): Promise<string> {
        // Find the invoice with the highest sequence in this series
        // Note: We need to rely on the fact that documents are created sequentially.
        const lastInvoice = await prisma.invoice.findFirst({
            where: {
                seriesId: seriesId,
                isSigned: true
            },
            orderBy: {
                invoiceNo: 'desc' // Assuming invoiceNo format "FT 2024/10" sorts correctly? Ideally use a sequence field on Invoice but we don't have one explicitly separate. 
                // Using systemEntryDate is safer? Or just findFirst.
                // Actually, we should probably add 'sequence' to Invoice to be sure.
                // For now, let's look for the one with 'currentSequence' of the series?
                // No, the series 'currentSequence' points to the LAST one.
            }
        });

        // Better approach: Get the series current value.
        const series = await prisma.documentSeries.findUnique({ where: { id: seriesId } });
        if (!series || series.currentSequence === 0) {
            return ''; // First document
        }

        // Find the invoice that corresponds to the series.currentSequence
        // We need to parse invoiceNo or just find by created date desc?
        // AGT says "last document issued".

        const lastDoc = await prisma.invoice.findFirst({
            where: { seriesId: seriesId, isSigned: true },
            orderBy: { systemEntryDate: 'desc' }
        });

        return lastDoc?.hash || '';
    }

    /**
     * Increment the series sequence.
     * MUST be called inside a transaction ideally.
     */
    static async incrementSeries(seriesId: string, prismaTx: any) {
        return await prismaTx.documentSeries.update({
            where: { id: seriesId },
            data: {
                currentSequence: { increment: 1 }
            }
        });
    }

    /**
     * Generates the full invoice number string e.g. "FT 2024/1"
     */
    static formatInvoiceNumber(type: string, seriesCode: string, sequence: number) {
        return `${type} ${seriesCode}/${sequence}`;
    }
}
