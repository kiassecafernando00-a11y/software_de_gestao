import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { signInvoice } from '@/lib/agt/signature';
import { logAudit } from '@/lib/audit';
import { calculateIVAIncluded, determineIVARate } from '@/lib/agt/iva';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const type = searchParams.get('type');

        const where: any = {};
        if (status) {
            if (status.includes(',')) {
                where.status = { in: status.split(',') };
            } else {
                where.status = status;
            }
        }
        if (type) where.type = type;

        const limit = searchParams.get('limit');

        const invoices = await prisma.invoice.findMany({
            where,
            include: {
                client: true,
                items: true,
                transactions: true
            },
            orderBy: { date: 'desc' },
            take: limit ? parseInt(limit) : undefined
        });

        return NextResponse.json(invoices);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching invoices' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const body = await request.json();
        const {
            clientId, items, type, status, total,
            customerName, customerNif, customerAddress, paymentMethod,
            paymentTermId, dueDate,
            // Installment Fields
            installments: numInstallments,
            downPayment,
            firstDueDate,
            // Backdated Sales
            customDate
        } = body;

        let activeCashSession = null;
        let targetSessionId = null;

        // --- BACKDATED SESSION LOGIC ---
        const today = new Date();
        const saleDateObj = customDate ? new Date(customDate) : new Date();
        const isBackdated = customDate && (
            saleDateObj.getDate() !== today.getDate() ||
            saleDateObj.getMonth() !== today.getMonth() ||
            saleDateObj.getFullYear() !== today.getFullYear()
        );

        if (isBackdated) {
            // 1. Find existing session for that day
            const startOfDay = new Date(saleDateObj); startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(saleDateObj); endOfDay.setHours(23, 59, 59, 999);

            const pastSession = await prisma.cashSession.findFirst({
                where: {
                    userId: user.id,
                    startTime: { gte: startOfDay, lte: endOfDay }
                }
            });

            if (pastSession) {
                targetSessionId = pastSession.id;
                activeCashSession = pastSession; // Treat as active context
            } else {
                // 2. Create Retroactive CLOSED Session
                const newSession = await prisma.cashSession.create({
                    data: {
                        userId: user.id,
                        status: 'CLOSED',
                        startTime: saleDateObj, // Approximate time
                        endTime: saleDateObj,
                        initialAmount: 0 // Assume 0 for history reconstruction
                    }
                });
                targetSessionId = newSession.id;
                activeCashSession = newSession;
            }
        } else {
            // Normal Logic: Find Active OPEN Session
            activeCashSession = await prisma.cashSession.findFirst({
                where: { userId: user.id, status: 'OPEN' }
            });

            if (!activeCashSession) {
                return NextResponse.json({ error: 'Caixa Fechado. Abra o caixa para realizar vendas.' }, { status: 403 });
            }
            targetSessionId = activeCashSession.id;
        }


        const companyConfig = await prisma.systemConfig.findFirst();

        // Removed original body parsing line as it is moved up

        // --- AGT CERTIFICATION: SIGNATURE & SEQUENTIAL NUMBERING ---

        // 1. Determine Document Type and Series Code
        let docType = 'FT'; // Default Fatura
        if (type === 'RECEIPT') docType = 'FR'; // Fatura-Recibo
        else if (type === 'PROFORMA') docType = 'PP'; // Proforma (AGT uses PP usually, or PF)
        else if (type === 'CREDIT_NOTE') docType = 'NC';
        else if (type === 'DEBIT_NOTE') docType = 'ND';

        // 2. Get Series (Transactional)
        // We handle everything in a transaction to ensure no gaps in numbering
        const result = await prisma.$transaction(async (tx) => {

            // A. Get or Init Series
            const year = new Date().getFullYear().toString();
            let series = await tx.documentSeries.findUnique({
                where: {
                    code_documentType: { code: year, documentType: docType }
                }
            });

            if (!series) {
                series = await tx.documentSeries.create({
                    data: {
                        code: year,
                        documentType: docType,
                        currentSequence: 0,
                        isDefault: true,
                        isOpen: true
                    }
                });
            }

            if (!series.isOpen) {
                throw new Error(`A série ${series.code} (${docType}) está fechada.`);
            }

            // B. Calculate Next Sequence
            const nextSequence = series.currentSequence + 1;
            const invoiceNo = `${docType} ${series.code}/${nextSequence}`;

            // C. Get Previous Hash (from the immediately preceding document of this series)
            // Since we are inside a transaction and locking is tricky with SQLite, checking the last one by DB view is safer
            // Note: For high concurrency in Postgres we'd lock the series row. In SQLite, writes are serialized anyway.
            const lastInvoice = await tx.invoice.findFirst({
                where: { seriesId: series.id, isSigned: true },
                orderBy: { invoiceNo: 'desc' } // or systemEntryDate
            });

            const previousHash = lastInvoice?.hash || '';

            // D. Generate Signature
            let docDate = new Date();

            // BACKDATE LOGIC: Use customDate as explicit DocDate
            if (isBackdated) {
                docDate = new Date(customDate);
            } else if (activeCashSession) {
                // If using a stale open session
                const sessionDate = new Date(activeCashSession.startTime);
                const now = new Date();
                const isDifferentDay = sessionDate.getDate() !== now.getDate() ||
                    sessionDate.getMonth() !== now.getMonth() ||
                    sessionDate.getFullYear() !== now.getFullYear();

                if (isDifferentDay) {
                    docDate = sessionDate;
                }
            }

            const systemEntryDate = new Date(); // Always now (Audit trail)
            const grossTotal = parseFloat(total);

            const { hash, plainText, shortHash, keyVersion } = signInvoice({
                invoiceDate: docDate, // Use the backdated or current date
                systemEntryDate: systemEntryDate,
                invoiceNo: invoiceNo,
                grossTotal: grossTotal,
                previousHash: previousHash
            });

            // E. Create Invoice
            let finalStatus = 'PENDING';
            if (type === 'RECEIPT') finalStatus = 'PAID';
            else if (type === 'PROFORMA') finalStatus = 'DRAFT'; // Proformas are not signed in the same way usually, but AGT requires signature for all commercial docs
            else if (status === 'PAID') finalStatus = 'PAID';

            const newInvoice = await tx.invoice.create({
                data: {
                    type: type || 'INVOICE',
                    status: finalStatus,
                    date: docDate,
                    total: grossTotal,
                    clientId: clientId,
                    paymentTermId: paymentTermId,
                    dueDate: dueDate ? new Date(dueDate) : null,
                    userId: user.id,
                    sessionId: activeCashSession.id,
                    customerName: customerName,
                    customerNif: customerNif,
                    customerAddress: customerAddress,

                    // AGT Fields
                    seriesId: series.id,
                    invoiceNo: invoiceNo,
                    hash: hash,
                    hashControl: `${keyVersion}-${series.id}`, // Version-SeriesID as placeholder usually, or KeyVersion-CertNum
                    encryptionVersion: keyVersion,
                    previousHash: previousHash,
                    sourceBilling: 'P', // Produced by this system
                    systemEntryDate: systemEntryDate,
                    isSigned: true,

                    saftInvoiceType: docType,

                    // Calculate IVA for entire invoice
                    taxBase: 0, // Will be calculated below after items
                    taxRate: companyConfig?.taxRate || 14,
                    taxAmount: 0, // Will be calculated below

                    items: {
                        create: items.map((item: any) => {
                            // Calculate item total BEFORE tax
                            const itemSubtotal = (item.price * item.quantity) * (1 - (item.discount || 0) / 100);

                            // Determine IVA rate (can be customized per item in the future)
                            const itemTaxRate = item.taxRate || companyConfig?.taxRate || 14;

                            // Calculate IVA INCLUDED (most common in Angola - prices include tax)
                            const ivaCalc = calculateIVAIncluded(itemSubtotal, itemTaxRate);

                            return {
                                description: item.name,
                                quantity: item.quantity,
                                unitPrice: item.price,
                                discount: item.discount || 0,
                                total: itemSubtotal,
                                productId: item.productId,
                                serviceId: item.serviceId,
                                // AGT Tax Fields
                                taxRate: ivaCalc.taxRate,
                                taxAmount: ivaCalc.taxAmount
                            };
                        })
                    },
                    paidAmount: downPayment || 0,

                    // Create Transaction for Full Payment OR Down Payment OR Split Payments
                    transactions: {
                        create: body.splitPayments && body.splitPayments.length > 0
                            ? body.splitPayments.map((sp: { method: string, amount: number }) => ({
                                type: 'INCOME',
                                category: 'Vendas',
                                amount: sp.amount,
                                description: `Venda ${invoiceNo} (${sp.method === 'CASH' ? 'Dinheiro' : 'Multicaixa'})`,
                                userId: user.id,
                                sessionId: targetSessionId,
                                status: 'COMPLETED',
                                paymentMethod: sp.method,
                                date: docDate, // Use document date for transaction date
                                origin: 'INVOICE',
                            }))
                            : (finalStatus === 'PAID' || (downPayment && downPayment > 0)) ? [{
                                type: 'INCOME',
                                category: 'Vendas',
                                amount: finalStatus === 'PAID' ? grossTotal : (downPayment || 0),
                                description: finalStatus === 'PAID' ? `Venda ${invoiceNo}` : `Entrada Venda ${invoiceNo}`,
                                userId: user.id,
                                sessionId: targetSessionId,
                                status: 'COMPLETED',
                                paymentMethod: paymentMethod || 'CASH',
                                date: docDate, // Use document date for transaction date
                                origin: 'INVOICE',
                            }] : []
                    },

                    // Create Installments if applicable
                    installments: (numInstallments && numInstallments > 0) ? {
                        create: Array.from({ length: numInstallments }).map((_, index) => {
                            const remaining = grossTotal - (downPayment || 0);
                            const amountPerInstallment = remaining / numInstallments;

                            const dDate = new Date(firstDueDate || new Date());
                            dDate.setMonth(dDate.getMonth() + index);

                            return {
                                number: index + 1,
                                amount: amountPerInstallment,
                                dueDate: dDate,
                                status: 'PENDING'
                            };
                        })
                    } : undefined
                },
                include: {
                    items: true,
                    client: true,
                    transactions: true,
                    series: true
                }
            });

            // F. Increment Series
            await tx.documentSeries.update({
                where: { id: series.id },
                data: { currentSequence: nextSequence }
            });

            return newInvoice;
        });

        // Use the result for the rest of logic
        const invoice = result;

        // Calculate and Update Invoice Total IVA (outside transaction for safety)
        // Fetch items to calculate totals
        const invoiceWithItems = await prisma.invoice.findUnique({
            where: { id: invoice.id },
            include: { items: true, client: true, transactions: true, series: true }
        });

        if (invoiceWithItems) {
            const totalTaxAmount = invoiceWithItems.items.reduce((sum: number, item: any) => sum + (item.taxAmount || 0), 0);
            const totalTaxBase = invoiceWithItems.items.reduce((sum: number, item: any) => {
                const itemTaxBase = item.total - (item.taxAmount || 0);
                return sum + itemTaxBase;
            }, 0);

            await prisma.invoice.update({
                where: { id: invoice.id },
                data: {
                    taxBase: parseFloat(totalTaxBase.toFixed(2)),
                    taxAmount: parseFloat(totalTaxAmount.toFixed(2))
                }
            });
        }

        // 3. Update Stock & Create Movements (ONLY for real sales, not PROFORMA)
        if (type !== 'PROFORMA') {
            for (const item of items) {
                if (item.productId) {
                    await prisma.product.update({
                        where: { id: item.productId },
                        data: { stock: { decrement: item.quantity } }
                    });

                    // Create Stock Movement (History)
                    await prisma.stockMovement.create({
                        data: {
                            productId: item.productId,
                            type: 'EXIT',
                            quantity: item.quantity,
                            reason: `Venda ${invoice.invoiceNo}`
                        }
                    });
                }
            }
        }

        // 4. Update Client Credit Balance if applicable
        if (clientId && invoice.status === 'PENDING') {
            const debt = invoice.total - (invoice.paidAmount || 0);
            if (debt > 0) {
                await prisma.client.update({
                    where: { id: clientId },
                    data: { creditBalance: { increment: debt } }
                });
            }
        } else if (clientId && invoice.status === 'PAID' && type === 'RECEIPT') {
            // If it's a direct receipt, we might want to check if it's paying off debt 
            // but usually a new invoice-receipt (FR) is a new sale at pronto.
        }

        // 5. Save Invoice to Disk (Automatic Backup)
        try {
            const homeDir = os.homedir();
            const docsDir = path.join(homeDir, 'Documents', 'Facturas');

            // Ensure directory exists
            await fs.mkdir(docsDir, { recursive: true });

            // Generate Filename
            const filename = `Fatura_${invoice.id}_${new Date().toISOString().split('T')[0]}.html`;
            const filePath = path.join(docsDir, filename);

            // Fetch Company Info
            const companyInfo = {
                name: companyConfig?.companyName || 'MUNDO CRIAT',
                nif: companyConfig?.nif || 'N/A',
                address: companyConfig?.address || 'Angola',
                phone: companyConfig?.phone || '',
                email: companyConfig?.email || '',
                // @ts-ignore
                currency: (companyConfig?.currency === 'Kz' ? 'AOA' : companyConfig?.currency) || 'AOA',
                // @ts-ignore
                taxRate: companyConfig?.taxRate || 14
            };

            // Generate HTML Content
            const htmlContent = `
<!DOCTYPE html>
<html lang="pt-AO">
<head>
    <meta charset="UTF-8">
    <title>${invoice.invoiceNo}</title>
    <style>
        @page { margin: 0; }
        body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px; margin: 0; font-size: 14px; color: #000; line-height: 1.4; }
        .header { display: flex; flexDirection: column; align-items: flex-start; gap: 5px; margin-bottom: 20px; border-bottom: 3px solid #000; padding-bottom: 10px; }
        .logo { width: 100%; }
        .company-info { text-align: left; font-size: 13px; color: #000; width: 100%; }
        .grid-info { display: grid; grid-template-columns: repeat(4, 1fr); margin-bottom: 20px; }
        .grid-cell { padding: 5px; text-align: center; }
        .grid-cell:last-child { border-right: none; }
        .label { font-size: 10px; text-transform: uppercase; margin-bottom: 2px; }
        .value { font-size: 14px; font-weight: 900; }
        
        .entities { display: grid; grid-template-columns: 1fr; margin-bottom: 20px; }
        .entity-box { padding: 10px; background-color: #f9f9f9; border-radius: 4px; }
        .entity-title { margin: 0 0 5px 0; font-size: 11px; font-weight: bold; text-transform: uppercase; margin-bottom: 5px; color: #555; }
        .entity-content { font-size: 13px; font-weight: bold; }
        
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th { background-color: #000; color: white; padding: 5px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
        .items-table td { padding: 5px; text-align: center; font-weight: bold; font-size: 13px; border-bottom: 1px solid #eee; }
        .items-table td.left { text-align: left; }
        .items-table td.right { text-align: right; }
        .items-table tr:last-child td { border-bottom: none; }
        
        .footer { display: flex; gap: 20px; margin-bottom: 20px; }
        .notes { flex: 1; padding: 10px; }
        .totals { width: 300px; }
        .total-row { display: flex; justify-content: space-between; padding: 5px; border-bottom: 1px solid #eee; font-weight: bold; font-size: 13px; }
        .total-final { display: flex; justify-content: space-between; padding: 10px; background-color: #000; color: white; font-weight: 900; font-size: 15px; margin-top: 10px; }
        
        .signature { text-align: center; border-top: 1px solid #000; padding-top: 10px; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-top: auto; }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">
            <h1 style="font-size: 32px; font-weight: 900; margin: 0; text-transform: uppercase;">${companyInfo.name}</h1>
        </div>
        <div class="company-info">
            <strong>${companyInfo.address}</strong><br>
            <strong>${companyInfo.email}</strong> | <strong>${companyInfo.phone}</strong><br>
            <strong>NIF: ${companyInfo.nif}</strong>
            ${companyConfig?.commercialRegistryNumber ? `<br><strong>Reg. Com: ${companyConfig.commercialRegistryNumber}</strong>` : ''}
            ${companyConfig?.companyCapital ? ` | <strong>Cap. Social: ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(companyConfig.companyCapital)}</strong>` : ''}
        </div>
    </div>

    <div class="grid-info">
        <div class="grid-cell" style="text-align: center;">
            <div class="label">DOCUMENTO</div>
            <div class="value">${type === 'PROFORMA' ? 'PROFORMA' :
                    type === 'RECEIPT' ? 'FATURA-RECIBO' :
                        type === 'CREDIT_NOTE' ? 'NOTA DE CRÉDITO' : 'FATURA'}</div>
        </div>
        <div class="grid-cell" style="text-align: center;">
            <div class="label">NÚMERO</div>
            <div class="value">${invoice.invoiceNo}</div> 
        </div> 
        <div class="grid-cell" style="text-align: center;">
            <div class="label">DATA EMISSÃO</div>
            <div class="value">${new Date(invoice.date).toLocaleDateString('pt-AO')}</div>
        </div>
        <div class="grid-cell" style="text-align: center;">
            <div class="label">MÉTODO PAGAM.</div>
            <div class="value" style="text-transform: uppercase;">${(paymentMethod || 'CASH') === 'CASH' ? 'DINHEIRO' :
                    (paymentMethod || 'CASH') === 'CARD' ? 'MULTICAIXA' :
                        (paymentMethod || 'CASH') === 'TRANSFER' ? 'TRANSF.' :
                            (invoice.status === 'PENDING' ? 'PRAZO' : 'A PRONTO')
                }</div>
        </div>
    </div>

    <div class="entities">
        <div class="entity-box" style="grid-column: span 2;">
            <h3 class="entity-title">FACTURADO A (CLIENTE)</h3>
            <div class="entity-content" style="display: flex; justify-content: space-between;">
                <div>
                    ${invoice.customerName || invoice.client?.name || 'Consumidor Final'}<br>
                    <div style="font-size: 13px; margin-top: 5px; line-height: 1.6;">
                        ${invoice.customerAddress || invoice.client?.address || 'Endereço não informado'}<br>
                        NIF: ${invoice.customerNif || invoice.client?.nif || '999999999'}<br>
                    </div>
                </div>
                <div style="text-align: right; font-size: 13px;">
                    ${invoice.client?.phone ? 'Tel: <strong>' + invoice.client.phone + '</strong><br>' : ''}
                    ${invoice.client?.email ? 'Email: <strong>' + invoice.client.email + '</strong>' : ''}
                </div>
            </div>
        </div>
    </div>

    <table class="items-table">
        <thead>
            <tr>
                <th style="width: 50px;">Nº</th>
                <th style="text-align: left;">DESCRIÇÃO</th>
                <th style="width: 80px;">QTD</th>
                <th style="width: 120px; text-align: right;">PREÇO UNIT.</th>
                <th style="width: 80px;">DESC.</th>
                <th style="width: 140px; text-align: right;">TOTAL</th>
            </tr>
        </thead>
        <tbody>
            ${invoice.items.map((item: any, i: number) => `
            <tr>
                <td>${i + 1}</td>
                <td class="left">${item.description}</td>
                <td>${item.quantity}</td>
                <td class="right">${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(item.unitPrice)}</td>
                <td>${item.discount || 0}%</td>
                <td class="right">${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(item.total)}</td>
            </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="footer">
        <div class="notes">
            <h4 class="entity-title">COORDENADAS BANCÁRIAS</h4>
            <pre style="font-family: inherit; white-space: pre-wrap; margin: 0; font-size: 13px; font-weight: bold;">${companyConfig?.bankDetails || 'N/A'}</pre>
            <div style="margin-top: 20px;">
                <h4 class="entity-title">OBSERVAÇÕES</h4>
                <p style="margin: 0; font-size: 12px; font-style: italic; font-weight: bold;">Os bens/serviços foram colocados à disposição do adquirente na data do documento.</p>
            </div>
        </div>
        <div class="totals">
            <div class="total-row"><span>SUBTOTAL</span> <span>${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(invoice.taxBase || invoice.total)}</span></div>
            <div class="total-row"><span>IMPOSTO (${companyInfo.taxRate}%)</span> <span>${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(invoice.taxAmount || 0)}</span></div>
            <div class="total-final"><span>TOTAL A RECEBER</span> <span>${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: companyInfo.currency }).format(invoice.total)}</span></div>
        </div>
    </div>

    <div class="signature">
        ${type === 'PROFORMA' ? '<div style="font-size: 14px; color: #dc2626; margin-bottom: 10px; font-weight: 900; border: 2px solid #dc2626; padding: 5px; display: inline-block;">ESTE DOCUMENTO NÃO SERVE DE FATURA</div><br>' : ''}
        ${companyConfig?.certificationNumber ? `Software Validado Nº ${companyConfig.certificationNumber} | Sistema Kiasoft` : 'Sistema em Modo de Testes (Não Certificado)'}<br>
        <span style="font-size: 10px; font-family: monospace; font-weight: normal;">Hash: ${(invoice.hash || '').substring(0, 4)} - ${(invoice.hash || '').substring(4, 8)} - ${(invoice.hash || '').substring(8, 12)} - ${(invoice.hash || '').substring(12, 16)}</span>
        <br>
        <span style="font-size: 10px;">${(invoice.hash || '').charAt(0)}${(invoice.hash || '').charAt(10)}${(invoice.hash || '').charAt(20)}${(invoice.hash || '').charAt(30)} - Processado por programa validado ${companyConfig?.certificationNumber ? `n.º ${companyConfig.certificationNumber}` : ''}</span>
    </div>
</body>
</html>
            `;

            await fs.writeFile(filePath, htmlContent);


        } catch (fileError) {
            console.error("Error saving invoice file:", fileError);
            // Don't fail the request if file save fails, just log it
        }

        // 7. Log Activity
        await logAudit(
            'CREATE',
            'INVOICE',
            `Fatura ${invoice.invoiceNo} (${invoice.type}) criada para ${invoice.customerName || invoice.client?.name}`,
            invoice.id.toString(),
            user.id
        );

        return NextResponse.json(invoice);
    } catch (error: any) {
        console.error("CRITICAL API ERROR:", error);
        return NextResponse.json({
            error: error.message || 'Error processing sale',
            stack: error.stack
        }, { status: 500 });
    }
}
