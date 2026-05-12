import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AutoPrint } from '@/components/features/AutoPrint';

export const dynamic = 'force-dynamic';

interface Props {
    params: {
        id: string;
    };
}

export default async function ReceiptPrintPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const invoiceId = parseInt(id);

    if (isNaN(invoiceId)) {
        return notFound();
    }

    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { items: true, client: true },
    });

    if (!invoice) return notFound();

    const systemConfig = await prisma.systemConfig.findFirst();

    const company = {
        name: systemConfig?.companyName || "Nome da Empresa",
        nif: systemConfig?.nif || "999999999",
        address: systemConfig?.address || "Endereço da Empresa",
        city: systemConfig?.province || "Luanda",
        phone: systemConfig?.phone || "",
        email: systemConfig?.email || "",
        certification: systemConfig?.certificationNumber || "00/AGT/2025",
        logoUrl: systemConfig?.logoUrl,
    };

    // Data handling
    const docType = invoice.type === 'PROFORMA' ? 'PROFORMA' : 'FATURA/RECIBO';
    const docNum = invoice.type === 'PROFORMA' ? `PF ${invoice.invoiceNo}` : `#${invoice.invoiceNo}`;
    const createdAt = format(new Date(invoice.createdAt), 'dd/MM/yyyy, HH:mm:ss', { locale: ptBR });

    // Hash simulation or real
    // Current requirement: "Hash: aCrs - Processado por Computador"
    const hashShort = `Hash: ${invoice.id.toString().substring(0, 4)} - Processado por Computador`;

    // Totals
    const subtotal = invoice.total;
    const tax = 0;
    const total = invoice.total;
    const paid = invoice.total;
    const change = 0;

    return (
        <div className="receipt-container" style={{
            fontFamily: "Arial, Helvetica, sans-serif",
            width: '80mm', // Set to 80mm as requested
            padding: '2mm 2mm',
            backgroundColor: 'white',
            color: 'black',
            fontSize: '11px',
            lineHeight: '1.2',
            margin: '0 auto',
            fontWeight: '500'
        }}>
            <style>{`
                @media print {
                    @page { margin: 0; size: auto; }
                    body { margin: 0; padding: 0; }
                }
                .dashed-line {
                    border-top: 1px dashed black;
                    margin: 8px 0;
                    width: 100%;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .text-bold { fontWeight: bold; }
                .receipt-table { width: 100%; border-collapse: collapse; table-layout: fixed; } 
                .receipt-table th {
                    text-align: left;
                    border-bottom: 1px dashed black !important;
                    padding-bottom: 4px;
                    font-size: 10px;
                    background-color: transparent !important;
                    color: black !important;
                    -webkit-print-color-adjust: exact;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .receipt-table td {
                    padding: 4px 0;
                    vertical-align: top;
                    color: black !important;
                    font-size: 10px;
                    overflow-wrap: break-word;
                }
                .text-small { font-size: 10px; }
            `}</style>

            {/* Header with Logo */}
            <div className="text-center">
                {company.logoUrl && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                        <img src={company.logoUrl} alt="Logo" style={{ maxHeight: '50px', maxWidth: '100%', objectFit: 'contain' }} />
                    </div>
                )}

                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{company.name}</div>
                <div>{company.address}</div>
                <div>{company.city}, Angola</div>
                <div>NIF: {company.nif}</div>
                {company.phone && <div>Tel: {company.phone}</div>}
            </div>

            <div className="dashed-line"></div>

            <div className="text-center">
                <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{docType}</div>
                <div style={{ fontSize: '13px' }}>{docNum}</div>
                <div>{createdAt}</div>
            </div>

            <div className="dashed-line"></div>

            {/* Client */}
            <div style={{ marginBottom: '4px' }}>
                <span style={{ fontWeight: 'bold' }}>CLIENTE:</span>
                <div style={{ marginLeft: '8px' }}>
                    {invoice.customerName || invoice.client?.name || 'Consumidor Final'}
                    {invoice.customerNif && <span> (NIF: {invoice.customerNif})</span>}
                </div>
            </div>

            <div className="dashed-line"></div>

            {/* Items Table */}
            <table className="receipt-table">
                <thead>
                    <tr>
                        <th style={{ width: '8%' }}>Nº</th>
                        <th style={{ width: '42%' }}>Desc</th>
                        <th style={{ width: '10%', textAlign: 'center' }}>Qtd</th>
                        <th style={{ width: '20%', textAlign: 'right' }}>P.Un</th>
                        <th style={{ width: '20%', textAlign: 'right' }}>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {invoice.items.map((item, index) => (
                        <tr key={item.id}>
                            <td className="text-small">{index + 1}</td>
                            <td className="text-small">{item.description}</td>
                            <td className="text-center text-small">{item.quantity}</td>
                            <td className="text-right text-small">
                                {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(item.unitPrice || 0)}
                            </td>
                            <td className="text-right text-small">
                                {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(item.total)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="dashed-line"></div>

            {/* Totals Section */}
            <div className="text-right">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Subtotal:</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Descontos:</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Imposto (0%):</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(tax)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '14px', fontWeight: 'bold' }}>
                    <span>TOTAL A PAGAR:</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(total)}</span>
                </div>
            </div>

            <div className="dashed-line"></div>

            {/* Payment Info */}
            <div className="text-right">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total Pago:</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(paid)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Troco:</span>
                    <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(change)}</span>
                </div>
            </div>

            <div className="dashed-line"></div>

            {/* Footer */}
            <div className="text-center" style={{ fontSize: '10px' }}>
                <div style={{ marginBottom: '4px' }}>{hashShort}</div>
                <div style={{ fontWeight: 'bold' }}>Software Validado nº {company.certification}</div>
                <div style={{ margin: '6px 0' }}>Obrigado pela preferência! Volte sempre.</div>
                <div style={{ opacity: 0.8 }}>Software por Kiasoft ({company.phone || 'Geral'})</div>
            </div>

            <AutoPrint />
        </div>
    );
}
