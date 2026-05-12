'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Printer, Download, Share2, Mail, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';

export default function FaturaPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const [data, setData] = useState<any>(null);

    const [showWhatsappModal, setShowWhatsappModal] = useState(false);
    const [whatsappPhone, setWhatsappPhone] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');

    useEffect(() => {
        if (params.id) {
            fetch(`/api/invoices/${params.id}`, { cache: 'no-store', headers: { 'Pragma': 'no-cache' } })
                .then(res => res.json())
                .then(data => {
                    console.log("INVOICE DATA RECEIVED:", data);
                    console.log("COMPANY COLORS:", data?.company?.primaryColor, data?.company?.secondaryColor);
                    setData(data);
                });
        }
    }, [params.id]);

    async function handleUpdateStatus(action: 'MARK_PAID') {
        if (!window.confirm('Confirmar recebimento do pagamento? Isso irá gerar uma entrada no caixa.')) return;

        try {
            const res = await fetch(`/api/invoices/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action })
            });

            if (res.ok) {
                toast.success('Status atualizado com sucesso!');
                fetch(`/api/invoices/${params.id}`).then(res => res.json()).then(setData);
            } else {
                const err = await res.json();
                toast.error('Erro: ' + err.error);
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão.');
        }
    }

    async function handleRequestCancellation() {
        if (!cancelReason) { toast.warning('Por favor, informe o motivo.'); return; }

        try {
            const res = await fetch(`/api/invoices/${params.id}/request-cancellation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: cancelReason })
            });

            if (res.ok) {
                toast.success('Solicitação enviada! Aguarde a aprovação do gerente.');
                setShowCancelModal(false);
                fetch(`/api/invoices/${params.id}`).then(res => res.json()).then(setData);
            } else {
                const err = await res.json();
                toast.error('Erro: ' + err.error);
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao enviar solicitação.');
        }
    }

    if (!data) return <div className="p-8 text-center">Carregando fatura...</div>;

    const { invoice, company } = data;

    if (!invoice) return <div className="p-8 text-center">Fatura não encontrada.</div>;

    const isThermal = invoice.type === 'RECEIPT' || searchParams.get('mode') === 'receipt';

    async function handleConvertInvoice() {
        if (!window.confirm('Converter Proforma em Fatura Final? Isso irá deduzir do estoque e registrar a transação.')) return;

        try {
            const res = await fetch(`/api/invoices/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'CONVERT' })
            });

            if (res.ok) {
                toast.success('Documento convertido em Fatura Final com sucesso!');
                fetch(`/api/invoices/${params.id}`).then(res => res.json()).then(setData);
            } else {
                const err = await res.json();
                toast.error('Erro: ' + err.error);
            }
        } catch (error) {
            toast.error('Erro de conexão.');
        }
    }

    return (
        <div style={{ maxWidth: isThermal ? '400px' : '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Actions Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }} className="no-print">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '999px',
                        fontWeight: 'bold',
                        backgroundColor: invoice.status === 'PAID' ? '#dcfce7' : invoice.status === 'CANCELLED' ? '#fee2e2' : '#fef9c3',
                        color: invoice.status === 'PAID' ? '#166534' : invoice.status === 'CANCELLED' ? '#991b1b' : '#854d0e',
                        border: '1px solid currentColor'
                    }}>
                        {invoice.status === 'PAID' ? 'PAGO' : invoice.status === 'CANCELLED' ? 'CANCELADA' : 'PENDENTE'}
                    </span>
                    {invoice.type === 'PROFORMA' && invoice.status !== 'CANCELLED' && (
                        <Button
                            onClick={handleConvertInvoice}
                            style={{ backgroundColor: '#f59e0b', color: 'white', border: 'none', fontWeight: 'bold' }}
                        >
                            CONVERTER EM FATURA
                        </Button>
                    )}
                    {invoice.cancellationRequests && invoice.cancellationRequests.some((r: any) => r.status === 'PENDING') && (
                        <span style={{ padding: '0.25rem 0.5rem', background: '#e0f2fe', color: '#0369a1', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                            Solicitação Pendente
                        </span>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>

                    {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
                        <Button
                            onClick={() => handleUpdateStatus('MARK_PAID')}
                            style={{ backgroundColor: '#10b981', color: 'white', border: 'none' }}
                        >
                            Confirmar Pagamento
                        </Button>
                    )}

                    {invoice.status !== 'CANCELLED' && (
                        <Button
                            onClick={() => setShowCancelModal(true)}
                            style={{ backgroundColor: '#ef4444', color: 'white', border: 'none' }}
                            disabled={invoice.cancellationRequests?.some((r: any) => r.status === 'PENDING')}
                        >
                            Solicitar Anulação
                        </Button>
                    )}

                    <Button onClick={() => window.print()}>
                        <Printer size={18} /> Imprimir
                    </Button>

                    <Button variant="outline" onClick={async () => {
                        const element = document.getElementById('invoice-print');
                        if (!element) return;
                        const opt = {
                            margin: 0,
                            filename: `Fatura_${invoice.id}.pdf`,
                            image: { type: 'jpeg', quality: 0.98 },
                            html2canvas: { scale: 2 },
                            // @ts-ignore
                            jsPDF: { unit: 'mm', format: isThermal ? [80, 200] : 'a4', orientation: 'portrait' }
                        };
                        try {
                            // @ts-ignore
                            const html2pdf = (await import('html2pdf.js')).default;
                            // @ts-ignore
                            await html2pdf().set(opt).from(element).save();
                        } catch (e) { toast.error('Erro ao baixar PDF'); }
                    }}>
                        <Download size={18} /> Baixar PDF
                    </Button>

                    <Button variant="outline" onClick={() => setShowWhatsappModal(true)}>
                        <Share2 size={18} /> WhatsApp
                    </Button>

                    <Button variant="outline" onClick={() => {
                        const subject = encodeURIComponent(`${invoice.type === 'PROFORMA' ? 'Proforma' : 'Fatura'} #${invoice.id} - ${company?.name}`);
                        const body = encodeURIComponent(
                            `Prezado(a) ${invoice.customerName || invoice.client?.name}, \n\n` +
                            `Segue em anexo o resumo do documento #${invoice.id}.\n` +
                            `Valor: ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(invoice.total)}\n\n` +
                            `Atenciosamente,\n${company?.name || 'Minha Empresa'}`
                        );
                        window.open(`mailto:${invoice.client?.email || ''}?subject=${subject}&body=${body}`, '_blank');
                    }}>
                        <Mail size={18} /> Email
                    </Button>
                    <Button variant="outline" onClick={() => {
                        window.close();
                        window.history.back();
                    }}>
                        <X size={18} /> Fechar
                    </Button>
                </div>
            </div>

            <Card style={{ padding: 0, border: 'none', boxShadow: 'none' }} id="invoice-print">
                {isThermal ? (
                    // THERMAL RECEIPT LAYOUT (DETAILED & COMPACT)
                    <div style={{ padding: '2mm', fontSize: '10px', backgroundColor: 'white', color: 'black', fontFamily: 'monospace', width: '100%', maxWidth: '80mm', margin: '0 auto', lineHeight: '1.0' }}>

                        {/* 1. COMPANY INFO */}
                        <div style={{ textAlign: 'center', marginBottom: '1mm' }}>
                            {company?.logoUrl && (
                                <img
                                    src={company.logoUrl}
                                    alt="Logo"
                                    style={{ maxWidth: '40mm', maxHeight: '15mm', objectFit: 'contain', margin: '0 auto 1mm auto', display: 'block' }}
                                />
                            )}
                            <h2 style={{ fontWeight: 'bold', fontSize: '11px', margin: 0, textTransform: 'uppercase' }}>{company?.name || 'Minha Empresa'}</h2>
                            <p style={{ margin: 0, fontSize: '9px' }}>{company?.address}</p>
                            <p style={{ margin: 0, fontSize: '9px' }}>NIF: {company?.nif}</p>
                            <p style={{ margin: 0, fontSize: '9px' }}>Tel: {company?.phone}</p>
                        </div>

                        <div style={{ borderBottom: '1px dashed black', margin: '1mm 0' }}></div>

                        {/* DOCUMENT INFO */}
                        <div style={{ textAlign: 'center', marginBottom: '1mm' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{invoice.type === 'RECEIPT' ? 'FATURA/RECIBO' : invoice.type === 'PROFORMA' ? 'PROFORMA' : 'DOCUMENTO'}</div>
                            {invoice.type === 'PROFORMA' && (
                                <div style={{ fontSize: '9px', color: 'red', fontWeight: 'bold', border: '1px solid red', padding: '1px', marginTop: '2px' }}>
                                    NÃO SERVE DE FATURA
                                </div>
                            )}
                            <div style={{ fontSize: '9px' }}>#{invoice.id}</div>
                            <div style={{ fontSize: '10px' }}>{new Date(invoice.date).toLocaleString()}</div>
                        </div>

                        <div style={{ borderBottom: '1px dashed black', margin: '1mm 0' }}></div>

                        {/* 2. CLIENT INFO */}
                        <div style={{ marginBottom: '1mm', fontSize: '9px' }}>
                            <div style={{ fontWeight: 'bold' }}>CLIENTE:</div>
                            <div>{invoice.customerName || invoice.client?.name}</div>
                            {(invoice.customerNif || invoice.client?.nif) && <div>NIF: {invoice.customerNif || invoice.client?.nif}</div>}
                        </div>

                        <div style={{ borderBottom: '1px dashed black', margin: '1mm 0' }}></div>

                        {/* 3. ITEMS TABLE */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid black' }}>
                                    <th style={{ textAlign: 'left' }}>Desc</th>
                                    <th style={{ textAlign: 'center' }}>Qtd</th>
                                    <th style={{ textAlign: 'right' }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.map((item: any) => (
                                    <tr key={item.id}>
                                        <td style={{ textAlign: 'left' }}>{item.description}</td>
                                        <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                                        <td style={{ textAlign: 'right' }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div style={{ borderTop: '1px dashed black', marginTop: '1mm', paddingTop: '1mm' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                <span>TOTAL:</span>
                                <span>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(invoice.total)}</span>
                            </div>
                        </div>

                        <div style={{ borderBottom: '1px dashed black', margin: '2mm 0' }}></div>

                        {/* 4. FOOTER */}
                        <div style={{ textAlign: 'center', fontSize: '8px' }}>
                            <div>Software Validado nº 00/AGT/2025</div>
                            <div>Obrigado pela preferência!</div>
                        </div>
                    </div>
                ) : (
                    // A4 LAYOUT (PREMIUM BUSINESS DESIGN)
                    <div style={{
                        padding: '40px',
                        backgroundColor: 'white',
                        minHeight: '297mm',
                        display: 'flex',
                        flexDirection: 'column',
                        color: '#1e293b',
                        fontFamily: "'Inter', sans-serif"
                    }}>
                        {/* 1. HEADER & BRANDING */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', alignItems: 'flex-start' }}>
                            <div>
                                {company?.logoUrl ? (
                                    <img src={company.logoUrl} alt="Logo" style={{ maxHeight: '60px', marginBottom: '15px', objectFit: 'contain' }} />
                                ) : (
                                    <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 900, color: '#0f172a', letterSpacing: '-1px' }}>{company?.name}</h1>
                                )}
                                <div style={{ fontSize: '11px', color: '#64748b', lineHeight: '1.6' }}>
                                    <p style={{ margin: 0 }}>{company?.address}</p>
                                    <p style={{ margin: 0 }}>NIF: <strong>{company?.nif}</strong></p>
                                    <p style={{ margin: 0 }}>Tel: {company?.phone} | {company?.email}</p>
                                    {company?.website && <p style={{ margin: 0 }}>{company.website}</p>}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{
                                    backgroundColor: '#0f172a',
                                    color: 'white',
                                    padding: '8px 20px',
                                    borderRadius: '4px',
                                    display: 'inline-block',
                                    marginBottom: '10px'
                                }}>
                                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                        {invoice.type === 'PROFORMA' ? 'FACTURA PROFORMA' : invoice.type === 'RECEIPT' ? 'FACTURA/RECIBO' : 'FACTURA'}
                                    </h2>
                                </div>
                                {invoice.type === 'PROFORMA' && (
                                    <div style={{ color: '#ef4444', fontWeight: '900', fontSize: '9px', border: '1px solid #ef4444', padding: '4px', marginBottom: '10px', textTransform: 'uppercase' }}>
                                        Este documento não serve de factura
                                    </div>
                                )}
                                <div style={{ fontSize: '12px', color: '#334155' }}>
                                    <p style={{ margin: '2px 0' }}>Nº Documento: <strong>{invoice.invoiceNo || `#${invoice.id}`}</strong></p>
                                    <p style={{ margin: '2px 0' }}>Data de Emissão: {new Date(invoice.date).toLocaleDateString('pt-AO')}</p>
                                    <p style={{ margin: '2px 0' }}>Referência: {invoice.reference || '—'}</p>
                                </div>
                            </div>
                        </div>

                        {/* 2. CLIENT & BILLING INFO */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '40px',
                            marginBottom: '40px',
                            padding: '20px',
                            backgroundColor: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0'
                        }}>
                            <div>
                                <h3 style={{ fontSize: '9px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>FACTURADO A:</h3>
                                <div style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a', marginBottom: '5px' }}>{invoice.customerName || invoice.client?.name}</div>
                                <div style={{ fontSize: '11px', color: '#334155', lineHeight: '1.5' }}>
                                    <p style={{ margin: 0 }}>{invoice.customerAddress || invoice.client?.address || 'Endereço não especificado'}</p>
                                    <p style={{ margin: 0 }}>NIF: <strong>{invoice.customerNif || invoice.client?.nif || '999999999'}</strong></p>
                                    {invoice.client?.email && <p style={{ margin: 0 }}>Email: {invoice.client.email}</p>}
                                </div>
                            </div>
                            <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '40px' }}>
                                <h3 style={{ fontSize: '9px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>DETALHES DE PAGAMENTO:</h3>
                                <div style={{ fontSize: '11px', color: '#334155', lineHeight: '1.5' }}>
                                    <p style={{ margin: '4px 0' }}>Modo: <strong>{invoice.paymentMethod || 'Pronto Pagamento'}</strong></p>
                                    <p style={{ margin: '4px 0' }}>Vencimento: {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('pt-AO') : new Date(invoice.date).toLocaleDateString('pt-AO')}</p>
                                    <p style={{ margin: '4px 0' }}>Moeda: <strong>Kwanza (AOA)</strong></p>
                                </div>
                            </div>
                        </div>

                        {/* 3. ITEMS TABLE */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #0f172a' }}>
                                    <th style={{ textAlign: 'left', padding: '12px 10px', fontSize: '10px', color: '#0f172a', textTransform: 'uppercase' }}>Descrição do Serviço / Produto</th>
                                    <th style={{ textAlign: 'center', padding: '12px 10px', fontSize: '10px', color: '#0f172a', textTransform: 'uppercase', width: '60px' }}>Qtd</th>
                                    <th style={{ textAlign: 'right', padding: '12px 10px', fontSize: '10px', color: '#0f172a', textTransform: 'uppercase', width: '100px' }}>P. Unitário</th>
                                    <th style={{ textAlign: 'right', padding: '12px 10px', fontSize: '10px', color: '#0f172a', textTransform: 'uppercase', width: '80px' }}>Taxa</th>
                                    <th style={{ textAlign: 'right', padding: '12px 10px', fontSize: '10px', color: '#0f172a', textTransform: 'uppercase', width: '120px' }}>Total Líquido</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.map((item: any, idx: number) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? 'white' : '#fcfdfe' }}>
                                        <td style={{ padding: '12px 10px', fontSize: '11px' }}>
                                            <div style={{ fontWeight: 700 }}>{item.description}</div>
                                            {item.product?.code && <div style={{ fontSize: '9px', color: '#64748b' }}>Cód: {item.product.code}</div>}
                                        </td>
                                        <td style={{ padding: '12px 10px', textAlign: 'center', fontSize: '11px' }}>{item.quantity}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.unitPrice)}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>14%</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px', fontWeight: 800 }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* 4. TOTALS & SIGNATURE */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px', marginTop: 'auto' }}>
                            <div>
                                <div style={{ marginBottom: '20px' }}>
                                    <h3 style={{ fontSize: '9px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}>OBSERVAÇÕES / NOTAS:</h3>
                                    <p style={{ fontSize: '10px', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                                        {invoice.notes || 'Os bens/serviços foram colocados à disposição do adquirente na data e local do documento. Pagamento sujeito aos termos e condições acordados.'}
                                    </p>
                                </div>

                                <div style={{ marginTop: '40px', padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '9px', color: '#475569' }}>
                                    <p style={{ margin: '0 0 5px 0' }}><strong>COORDENADAS BANCÁRIAS:</strong></p>
                                    <p style={{ margin: 0 }}>BANCO: {company?.bankName || 'BANCO COMERCIAL'}</p>
                                    <p style={{ margin: 0 }}>IBAN: <strong>{company?.iban || 'AO06 0000 0000 0000 0000 0'}</strong></p>
                                </div>
                            </div>

                            <div>
                                <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
                                        <span style={{ color: '#64748b' }}>Total Ilíquido:</span>
                                        <span style={{ fontWeight: 700 }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(invoice.total / 1.14)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
                                        <span style={{ color: '#64748b' }}>Total IVA (14%):</span>
                                        <span style={{ fontWeight: 700 }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(invoice.total - (invoice.total / 1.14))}</span>
                                    </div>
                                    <div style={{ height: '1px', background: '#e2e8f0', margin: '15px 0' }}></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>TOTAL A PAGAR:</span>
                                        <span style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a' }}>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(invoice.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 5. AGT COMPLIANCE FOOTER */}
                        <div style={{ marginTop: '60px', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                <div style={{ fontSize: '8px', color: '#94a3b8', maxWidth: '60%' }}>
                                    <p style={{ margin: 0 }}>{invoice.hash ? `${invoice.hash.substring(0, 4)}-Processado por programa validado nº 000/AGT/2025` : 'Processado por programa validado nº 000/AGT/2025'}</p>
                                    <p style={{ margin: '2px 0' }}>Os bens/serviços foram colocados à disposição do adquirente na data e local deste documento.</p>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '9px', fontWeight: 700, color: '#64748b' }}>
                                    Página 1 de 1
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {showCancelModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', width: '400px', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'black' }}>
                        <h3 style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Solicitar Anulação</h3>
                        <p style={{ color: '#555', fontSize: '0.9rem' }}>A anulação requer aprovação de um gerente. Informe o motivo abaixo:</p>
                        <textarea
                            placeholder="Ex: Erro no lançamento, cliente desistiu..."
                            value={cancelReason}
                            onChange={e => setCancelReason(e.target.value)}
                            style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: '0.5rem', minHeight: '80px' }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <Button variant="ghost" onClick={() => setShowCancelModal(false)}>Cancelar</Button>
                            <Button onClick={handleRequestCancellation} style={{ background: '#ef4444', color: 'white' }}>
                                Enviar Solicitação
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {
                showWhatsappModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                        <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', width: '400px', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'black' }}>
                            <h3 style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Enviar por WhatsApp</h3>
                            <input
                                type="text"
                                placeholder="Ex: 244912345678"
                                value={whatsappPhone}
                                onChange={e => setWhatsappPhone(e.target.value)}
                                style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: '0.5rem' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <Button variant="ghost" onClick={() => setShowWhatsappModal(false)}>Cancelar</Button>
                                <Button onClick={async () => {
                                    const element = document.getElementById('invoice-print');
                                    const opt = {
                                        margin: 0,
                                        filename: `Fatura_${invoice.id}.pdf`,
                                        image: { type: 'jpeg' as const, quality: 1.0 },
                                        html2canvas: { scale: 3 },
                                        // @ts-ignore
                                        jsPDF: { unit: 'mm', format: isThermal ? [80, 200] as [number, number] : 'a4', orientation: 'portrait' as const },
                                        pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' }
                                    };
                                    try {
                                        // @ts-ignore
                                        const html2pdf = (await import('html2pdf.js')).default;
                                        if (element) await html2pdf().set(opt).from(element).save();
                                        const text = encodeURIComponent(`Olá, segue em anexo a Fatura #${invoice.id}.`);
                                        setTimeout(() => {
                                            window.open(`https://wa.me/${whatsappPhone}?text=${text}`, '_blank');
                                        }, 1500);
                                        setShowWhatsappModal(false);
                                    } catch (error) { toast.error('Erro ao gerar PDF.'); }
                                }}>
                                    <Share2 size={16} style={{ marginRight: '0.5rem' }} /> Enviar
                                </Button>
                            </div>
                        </div>
                    </div>
                )
            }

            <style jsx global>{`
        @media print {
          @page { margin: 0; size: ${isThermal ? '80mm auto' : 'auto'}; }
          .no-print { display: none !important; }
          body { background: white; }
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print {
            position: absolute;
            left: 0;
            top: 0;
            width: ${isThermal ? '80mm' : '100%'} !important;
            max-width: ${isThermal ? '80mm' : '100%'} !important;
            padding: ${isThermal ? '1mm' : '0'} !important;
            border: none;
            box-shadow: none;
            font-family: 'Courier New', monospace;
          }
          .print-color-adjust {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
          }
          tr { page-break-inside: avoid; break-inside: avoid; }
          td, th { page-break-inside: avoid; break-inside: avoid; border-color: #000 !important; color: #000 !important; }
          #invoice-print * { color: #000 !important; border-color: #000 !important; }
        }
      `}</style>
        </div >
    );
}
