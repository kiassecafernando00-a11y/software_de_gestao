/**
 * AGT VALIDATION ENDPOINT
 * Provides secure access for tax authority (AGT) inspectors to validate invoices
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateHashChain, validateSingleHash } from '@/lib/agt/hash-validator';
import { generateSaftXml } from '@/lib/saft';

// AGT Inspector credentials (stored in env for security)
const AGT_USERNAME = process.env.AGT_INSPECTOR_USERNAME || 'agt_inspector';
const AGT_PASSWORD = process.env.AGT_INSPECTOR_PASSWORD || 'change_this_password';

/**
 * Basic Auth validation
 */
function validateAuth(request: NextRequest): boolean {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) return false;

    const [type, credentials] = authHeader.split(' ');
    if (type !== 'Basic') return false;

    const decoded = Buffer.from(credentials, 'base64').toString();
    const [username, password] = decoded.split(':');

    return username === AGT_USERNAME && password === AGT_PASSWORD;
}

/**
 * Log AGT access for audit trail
 */
async function logAGTAccess(action: string, details?: any) {
    await prisma.auditLog.create({
        data: {
            action: 'AGT_INSPECTION',
            entity: 'SYSTEM',
            details: JSON.stringify({ action, timestamp: new Date(), ...details })
        }
    });
}

/**
 * GET /api/agt/validation
 * Query params:
 * - action: export_saft | validate_hash | get_invoice | validate_series
 * - startDate, endDate (for SAFT export)
 * - invoiceId (for single invoice validation)
 * - seriesId (for series validation)
 */
export async function GET(request: NextRequest) {
    // 1. Validate Authorization
    if (!validateAuth(request)) {
        return NextResponse.json(
            { error: 'Unauthorized. AGT credentials required.' },
            { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="AGT Inspection"' } }
        );
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    try {
        await logAGTAccess(action || 'unknown', { queryParams: Object.fromEntries(searchParams) });

        switch (action) {
            case 'export_saft': {
                // Export SAFT for a given period
                const startDate = new Date(searchParams.get('startDate') || new Date().getFullYear() + '-01-01');
                const endDate = new Date(searchParams.get('endDate') || new Date().getFullYear() + '-12-31');

                const companySettings = await prisma.systemConfig.findFirst();
                const saftXml = await generateSaftXml(startDate, endDate, companySettings);

                return new NextResponse(saftXml, {
                    headers: {
                        'Content-Type': 'application/xml; charset=windows-1252',
                        'Content-Disposition': `attachment; filename="SAFT_${startDate.toISOString().split('T')[0]}_${endDate.toISOString().split('T')[0]}.xml"`
                    }
                });
            }

            case 'validate_hash': {
                // Validate hash of a single invoice
                const invoiceId = parseInt(searchParams.get('invoiceId') || '0');
                const invoice = await prisma.invoice.findUnique({
                    where: { id: invoiceId }
                });

                if (!invoice || !invoice.hash) {
                    return NextResponse.json({ error: 'Invoice not found or not signed' }, { status: 404 });
                }

                const validation = validateSingleHash({
                    invoiceNo: invoice.invoiceNo!,
                    date: invoice.date,
                    systemEntryDate: invoice.systemEntryDate,
                    total: invoice.total,
                    previousHash: invoice.previousHash || '',
                    hash: invoice.hash
                });

                return NextResponse.json({
                    invoiceNo: invoice.invoiceNo,
                    isValid: validation.isValid,
                    storedHash: invoice.hash.substring(0, 40) + '...',
                    computedHash: validation.computedHash.substring(0, 40) + '...',
                    match: validation.isValid
                });
            }

            case 'validate_series': {
                // Validate entire document series
                const seriesId = searchParams.get('seriesId');
                if (!seriesId) {
                    return NextResponse.json({ error: 'seriesId required' }, { status: 400 });
                }

                const validation = await validateHashChain(seriesId);
                return NextResponse.json(validation);
            }

            case 'get_invoice': {
                // Get invoice details
                const invoiceId = parseInt(searchParams.get('invoiceId') || '0');
                const invoice = await prisma.invoice.findUnique({
                    where: { id: invoiceId },
                    include: {
                        items: true,
                        client: true,
                        transactions: true,
                        series: true
                    }
                });

                if (!invoice) {
                    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
                }

                return NextResponse.json({
                    ...invoice,
                    hashPreview: invoice.hash?.substring(0, 40) + '...'
                });
            }

            case 'stats': {
                // Get system statistics
                const totalInvoices = await prisma.invoice.count();
                const totalSigned = await prisma.invoice.count({ where: { isSigned: true } });
                const series = await prisma.documentSeries.findMany();

                return NextResponse.json({
                    totalInvoices,
                    totalSigned,
                    signedPercentage: ((totalSigned / totalInvoices) * 100).toFixed(2) + '%',
                    series: series.map(s => ({
                        code: s.code,
                        type: s.documentType,
                        currentSequence: s.currentSequence,
                        isOpen: s.isOpen
                    }))
                });
            }

            default:
                return NextResponse.json({
                    message: 'AGT Validation Endpoint',
                    availableActions: [
                        'export_saft - Export SAFT XML (params: startDate, endDate)',
                        'validate_hash - Validate invoice hash (params: invoiceId)',
                        'validate_series - Validate document series (params: seriesId)',
                        'get_invoice - Get invoice details (params: invoiceId)',
                        'stats - Get system statistics'
                    ]
                });
        }
    } catch (error: any) {
        console.error('AGT Validation Error:', error);
        await logAGTAccess('ERROR', { error: error.message });
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
