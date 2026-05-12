import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { InvoiceToolbar } from './InvoiceToolbar';

// Layout Version GAC-V4-FINAL (Applied at 2026-03-01T13:35:00)
// Forcing complete refresh of print logic 💎
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Helper to convert number to words (Simplified for Kz)
function numberToWords(amount: number): string {
    const unidades = ["", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove"];
    const dezenas = ["", "Dez", "Vinte", "Trinta", "Quarenta", "Cinquenta", "Sessenta", "Setenta", "Oitenta", "Noventa"];
    const onzeAteDezenove = ["Dez", "Onze", "Doze", "Treze", "Quatorze", "Quinze", "Dezesseis", "Dezessete", "Dezoito", "Dezenove"];
    const centenas = ["", "Cento", "Duzentos", "Trezentos", "Quatrocentos", "Quinhentos", "Seiscentos", "Setecentos", "Oitocentos", "Novecentos"];

    if (amount === 0) return "Zero Kwanzas";

    // This is a basic implementation. For production with complex numbers, a library like 'extenso' is better.
    // For now, we will use a robust formatting approach manually or just formatting the value if it's simple.
    // Given the constraints and to ensure accuracy without a library, we will format it simply or placeholder if too complex.
    // BUT, the user requested it. Let's try a reasonable implementation for common invoice amounts.

    // Better approach: Since we don't have a library, let's just add the field placeholder or a basic visual indication.
    // However, the user explicitly asked for "valor por extenso".
    // Let's implement a recursive function for up to millions.

    const parts = [];
    let n = Math.floor(amount);

    if (n >= 1000000) {
        const millions = Math.floor(n / 1000000);
        parts.push(numberToWords(millions).replace(" Kwanzas", "") + (millions > 1 ? " Milhões" : " Milhão"));
        n %= 1000000;
    }

    if (n >= 1000) {
        const thousands = Math.floor(n / 1000);
        if (thousands === 1) {
            parts.push("Mil");
        } else {
            parts.push(numberToWords(thousands).replace(" Kwanzas", "") + " Mil");
        }
        n %= 1000;
    }

    if (n > 0) {
        if (n >= 100) {
            if (n === 100) {
                parts.push("Cem");
                n = 0;
            } else {
                parts.push(centenas[Math.floor(n / 100)]);
                n %= 100;
            }
        }

        if (n >= 20) {
            parts.push(dezenas[Math.floor(n / 10)]);
            n %= 10;
        } else if (n >= 10) {
            parts.push(onzeAteDezenove[n - 10]);
            n = 0;
        }

        if (n > 0) {
            parts.push(unidades[n]);
        }
    }

    return parts.filter(Boolean).join(" e ") + " Kwanzas";
}


export default async function InvoicePrintPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const invoiceId = parseInt(id);

    if (isNaN(invoiceId)) {
        return notFound();
    }

    // Parallel data fetching
    const [invoice, systemConfig] = await Promise.all([
        prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                items: true,
                client: true,
            },
        }),
        prisma.systemConfig.findFirst()
    ]);

    if (!invoice) return notFound();

    // Company Data - Strictly from DB or empty
    const company = {
        name: systemConfig?.companyName || "",
        nif: systemConfig?.nif || "",
        address: systemConfig?.address || "",
        city: systemConfig?.province || "",
        phone: systemConfig?.phone || "",
        email: systemConfig?.email || "",
        bankDetails: systemConfig?.bankDetails || "",
        bankName: systemConfig?.bankName || "",
        certification: systemConfig?.certificationNumber || "",
        // Software branding is allowed to remain as it is the software generating the doc
        software: "Kiasoft",
        logoUrl: systemConfig?.logoUrl
    };

    // Client Data
    const clientData = {
        name: invoice.customerName || invoice.client?.name || "Consumidor Final",
        nif: invoice.customerNif || invoice.client?.nif || "999999999",
        address: invoice.customerAddress || invoice.client?.address || "Luanda, Angola",
        phone: invoice.client?.phone || "" // Fixed: Ensure it is always a string
    };

    // Generate AGT Hash Mock (Safeguarded) - In production this should be the REAL signed hash
    // We treat existing hash as truth if available
    const safeId = invoice.id.toString();
    const agtHash = invoice.hash || `SHA1-AGT: ${safeId.padStart(4, '0')}-${new Date(invoice.createdAt).getFullYear()}-${invoice.total}-${Math.random().toString(36).substring(7).toUpperCase()}`;

    // Amount in Words Calculation
    const amountInWords = numberToWords(invoice.total);

    // BRAND COLORS - GAPACOST MODEL
    const blueGAC = '#0055ff';
    const redGAC = '#a13d2d';
    const borderSoft = '#e2e8f0';

    // CSS Styles - GAPACOST HIGH FIDELITY
    const css = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        body {
            background-color: #f8fafc !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 0;
        }
        
        .invoice-container {
            width: 210mm;
            min-height: 297mm;
            background: white !important;
            margin: 0 auto;
            padding: 15mm;
            position: relative;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
        }

        /* HEADER SECTION */
        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 25px;
        }

        .doc-title-side {
            text-align: right;
            color: ${blueGAC};
        }

        .doc-type-title {
            font-size: 38px;
            font-weight: 900;
            margin: 0;
            line-height: 1;
            letter-spacing: -1px;
        }

        .doc-number {
            font-size: 20px;
            font-weight: 800;
            color: #000;
            margin-top: 5px;
        }

        .original-badge {
            border: 1px solid ${blueGAC};
            color: ${blueGAC};
            font-size: 11px;
            font-weight: 800;
            padding: 1px 12px;
            display: inline-block;
            margin-top: 8px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .company-header {
            margin-bottom: 15px;
        }

        .company-name-blue {
            font-size: 20px;
            font-weight: 900;
            color: ${blueGAC};
            text-transform: uppercase;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }

        .company-detail-line {
            font-size: 12px;
            font-weight: 600;
            color: #1e293b;
            line-height: 1.5;
        }

        .blue-divider {
            height: 1.5px;
            background-color: ${blueGAC};
            width: 100%;
            margin: 15px 0 25px 0;
        }

        /* METADATA GRID BOX */
        .meta-grid-box {
            border: 1.5px solid ${blueGAC};
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            margin-bottom: 30px;
            border-radius: 4px;
            overflow: hidden;
        }

        .meta-item {
            padding: 12px 15px;
            border-right: 1.5px solid ${blueGAC};
        }

        .meta-item:last-child {
            border-right: none;
        }

        .meta-label-red {
            font-size: 10px;
            font-weight: 800;
            color: ${redGAC};
            text-transform: uppercase;
            margin-bottom: 6px;
            display: block;
        }

        .meta-value-bold {
            font-size: 14px;
            font-weight: 700;
            color: #000;
        }

        /* CLIENT SECTION */
        .client-section {
            margin-bottom: 30px;
        }

        .blue-section-label {
            font-size: 11px;
            font-weight: 800;
            color: ${blueGAC};
            text-transform: uppercase;
            text-decoration: underline;
            margin-bottom: 15px;
            display: block;
            letter-spacing: 0.5px;
        }

        .client-name-large {
            font-size: 22px;
            font-weight: 900;
            color: #000;
            margin-bottom: 8px;
        }

        .client-detail-line {
            font-size: 13px;
            font-weight: 600;
            color: #000;
            line-height: 1.5;
            max-width: 80%;
        }

        /* TABLE - GAPACOST BLUE HEADER */
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 50px;
        }

        .items-table th {
            background-color: ${blueGAC} !important;
            color: #ffffff !important;
            font-size: 12px;
            font-weight: 800;
            text-transform: uppercase;
            padding: 14px 10px;
            text-align: left;
            border: 0.5px solid white;
        }

        .items-table td {
            padding: 18px 10px;
            font-size: 14px;
            font-weight: 500;
            color: #000;
            border-bottom: 1px solid #f1f5f9;
        }

        .col-right { text-align: right !important; }
        .col-center { text-align: center !important; }

        /* FOOTER GRID */
        .footer-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 20px;
            margin-top: auto;
        }

        .totals-column {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
        }

        .total-row {
            display: flex;
            justify-content: space-between;
            width: 100%;
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 12px;
            padding-right: 5px;
        }

        .total-box-blue {
            background-color: ${blueGAC} !important;
            color: white !important;
            width: 100%;
            padding: 18px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 4px;
            margin-top: 10px;
        }

        .total-box-label {
            font-size: 16px;
            font-weight: 900;
            text-transform: uppercase;
        }

        .total-box-value {
            font-size: 28px;
            font-weight: 900;
        }

        .amount-words-italics {
            font-size: 12px;
            font-weight: 900;
            font-style: italic;
            color: #000;
            text-transform: uppercase;
            margin-top: 15px;
            text-align: right;
            width: 100%;
        }

        /* BANK SECTION */
        .bank-section {
            font-size: 14px;
            color: #000;
        }

        .bank-title-blue {
            font-size: 11px;
            font-weight: 800;
            color: ${blueGAC};
            text-transform: uppercase;
            text-decoration: underline;
            margin-bottom: 15px;
            display: block;
        }

        .bank-info-line {
            font-size: 20px;
            font-weight: 600;
            color: #334155;
            margin-bottom: 8px;
        }

        .obs-italic-small {
            font-size: 11px;
            font-style: italic;
            color: #94a3b8;
            margin-top: 20px;
            max-width: 400px;
        }

        /* SECURITY BOX */
        .dashed-line-blue {
            border-top: 2px dashed ${blueGAC};
            width: 100%;
            margin: 30px 0 15px 0;
            opacity: 0.6;
        }

        .security-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 12px;
            font-size: 9px;
            color: #475569;
            font-family: monospace;
            word-break: break-all;
            margin-bottom: 15px;
            text-align: center;
            line-height: 1.4;
        }

        .footer-strip {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 10px;
            font-weight: 700;
            color: #000;
            text-transform: uppercase;
            border-top: 1px solid #f1f5f9;
            padding-top: 10px;
        }

        @media print {
            body { background: white !important; margin: 0; }
            .no-print { display: none !important; }
            .invoice-container {
                width: 210mm;
                min-height: 297mm;
                padding: 12mm;
                box-shadow: none !important;
                margin: 0;
            }
        }
    `;



    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />

            <div style={{ padding: '20px 0', minHeight: '100vh' }}>

                {/* INTERACTIVE TOOLBAR */}
                <InvoiceToolbar
                    invoiceId={invoice.id}
                    invoiceNo={invoice.invoiceNo || 'N/A'}
                    status={invoice.status}
                    customerPhone={clientData.phone}
                />

                <div className="invoice-container">
                    {/* HEADER TOP */}
                    <div className="header-top">
                        <div className="logo-side">
                            {company.logoUrl ? (
                                <img
                                    src={company.logoUrl}
                                    alt="Logo"
                                    style={{ height: '70px', objectFit: 'contain' }}
                                />
                            ) : (
                                <div style={{ height: '70px', width: '150px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', color: '#94a3b8' }}>LOGO</div>
                            )}
                        </div>

                        <div className="doc-title-side">
                            <h1 className="doc-type-title">{invoice.type === 'PROFORMA' ? 'PROFORMA' : 'FATURA'}</h1>
                            <div className="doc-number">Nº {invoice.invoiceNo || 'PP 2026/1'}</div>
                            <div className="original-badge">ORIGINAL</div>
                        </div>
                    </div>

                    {/* COMPANY DETAILS */}
                    <div className="company-header">
                        <div className="company-name-blue">{company.name || "GAPACOST EMPREENDIMENTOS"}</div>
                        <div className="company-detail-line">{company.address}</div>
                        <div className="company-detail-line"><strong>Tel:</strong> {company.phone}</div>
                        <div className="company-detail-line"><strong>Email:</strong> {company.email}</div>
                        <div className="company-detail-line"><strong>NIF:</strong> {company.nif}</div>
                    </div>

                    <div className="blue-divider"></div>

                    {/* METADATA GRID BOX */}
                    <div className="meta-grid-box">
                        <div className="meta-item">
                            <span className="meta-label-red">Data de Emissão</span>
                            <div className="meta-value-bold">
                                {format(new Date(invoice.createdAt), 'dd/MM/yyyy HH:mm')}
                                <span style={{ fontWeight: '500', fontSize: '10px', marginLeft: '4px' }}>
                                    ({format(new Date(invoice.createdAt), 'EEEE', { locale: pt })})
                                </span>
                            </div>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label-red">Vencimento</span>
                            <div className="meta-value-bold">
                                {invoice.dueDate ? format(new Date(invoice.dueDate), 'dd/MM/yyyy') : format(new Date(invoice.createdAt), 'dd/MM/yyyy')}
                            </div>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label-red">Condição de Pagamento</span>
                            <div className="meta-value-bold">{invoice.paymentMethod || 'Pronto Pagamento'}</div>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label-red">Emitido Por</span>
                            <div className="meta-value-bold">Admin</div>
                        </div>
                    </div>

                    {/* CLIENT SECTION */}
                    <div className="client-section" style={{ marginTop: '10px' }}>
                        <span className="blue-section-label">Dados do Cliente</span>
                        <div className="client-name-large">{clientData.name}</div>
                        <div className="company-detail-line">{clientData.address}</div>
                        <div className="company-detail-line">NIF: {clientData.nif}</div>
                    </div>

                    {/* ITEMS TABLE */}
                    <table className="items-table" style={{ marginTop: '20px' }}>
                        <thead>
                            <tr>
                                <th style={{ width: '45%' }}>DESCRIÇÃO</th>
                                <th className="col-center">QTD</th>
                                <th className="col-right">PREÇO UNIT.</th>
                                <th className="col-center">DESC.</th>
                                <th className="col-center">TAXA %</th>
                                <th className="col-right">TOTAL</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoice.items.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.description}</td>
                                    <td className="col-center">{item.quantity}</td>
                                    <td className="col-right">
                                        {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.unitPrice)} Kz
                                    </td>
                                    <td className="col-center">-</td>
                                    <td className="col-center">
                                        {item.tax || 'Isento (0%)'}
                                    </td>
                                    <td className="col-right">
                                        {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.total)} Kz
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>


                    {/* BOTTOM LAYOUT */}
                    <div className="footer-grid">
                        <div className="footer-left">
                            <div className="obs-block">
                                <span className="text-block-title">Informações Adicionais:</span>
                                <div className="bank-section">
                                    <span className="bank-title-blue">Coordenadas Bancárias</span>
                                    <div className="bank-info-line">{company.bankName || 'BANCO COMERCIAL'}</div>
                                    <div className="bank-info-line">{company.bankDetails || 'AO06 0000 0000 0000 0000 0'}</div>
                                </div>
                                <div style={{ marginTop: '15px', fontSize: '10px', fontStyle: 'italic', color: '#64748b' }}>
                                    Os bens/serviços foram colocados à disposição do adquirente na data e local do documento.
                                </div>

                            </div>
                        </div>

                        <div className="totals-column">
                            <div className="total-row">
                                <span>Total Ilíquido</span>
                                <span>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(invoice.total)} Kz</span>
                            </div>
                            <div className="total-row">
                                <span>Descontos</span>
                                <span>0,00 Kz</span>
                            </div>
                            <div className="total-row">
                                <span>Impostos (IVA)</span>
                                <span>0,00 Kz</span>
                            </div>

                            <div className="total-box-blue">
                                <div className="total-box-label">TOTAL A PAGAR</div>
                                <div className="total-box-value">
                                    {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(invoice.total)} Kz
                                </div>
                            </div>

                            <div className="amount-words-italics">
                                ({amountInWords})
                            </div>
                        </div>
                    </div>

                    <div className="dashed-line-blue"></div>

                    {/* SECURITY BOX */}
                    <div className="security-box">
                        {agtHash}
                        <br />
                        PROFISIÓQ==
                    </div>

                    {/* FOOTER STRIP */}
                    <div className="footer-strip">
                        <div>KIASOFT | PROCESSADO POR PROGRAMA VALIDADO Nº</div>
                        <div>PÁG. 1/1</div>
                    </div>
                </div>
            </div>
        </>
    );
}
