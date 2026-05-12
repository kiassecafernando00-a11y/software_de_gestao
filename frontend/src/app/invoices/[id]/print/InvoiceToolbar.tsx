'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { cancelInvoice, sendInvoiceEmailAction } from '@/app/actions/invoice-actions';

interface InvoiceToolbarProps {
    invoiceId: number;
    invoiceNo: string;
    status: string;
    customerPhone?: string;
}

export function InvoiceToolbar({ invoiceId, invoiceNo, status, customerPhone }: InvoiceToolbarProps) {
    const [isCancelling, setIsCancelling] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailAddress, setEmailAddress] = useState('');

    const handlePrint = () => {
        window.print();
    };

    const handleSavePDF = async () => {
        const element = document.querySelector('.invoice-container') as HTMLElement;
        if (!element) return;

        setIsSaving(true);

        try {
            // Dynamic import to avoid SSR issues
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;

            const opt = {
                margin: 0,
                filename: `Fatura_${invoiceNo}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
            };

            // Use a promise to handle the save process
            await html2pdf().set(opt).from(element).save();
        } catch (error) {
            console.error('Error saving PDF:', error);
            toast.error('Erro ao salvar PDF. Tente imprimir como PDF.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleOpenEmailModal = () => {
        setShowEmailModal(true);
    };

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        const element = document.querySelector('.invoice-container') as HTMLElement;
        if (!element || !emailAddress) return;

        setIsSendingEmail(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 0,
                filename: `Fatura_${invoiceNo}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
            };

            const pdfBlob = await html2pdf().set(opt).from(element).output('blob');
            const file = new File([pdfBlob], `Fatura_${invoiceNo}.pdf`, { type: 'application/pdf' });

            const formData = new FormData();
            formData.append('email', emailAddress);
            formData.append('invoiceNo', invoiceNo);
            formData.append('pdf', file);

            const result = await sendInvoiceEmailAction(formData);
            if (result.success) {
                toast.success('Email enviado com sucesso!');
                setShowEmailModal(false);
                setEmailAddress('');
            } else {
                toast.error('Erro ao enviar email: ' + result.error);
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao gerar PDF ou enviar email.');
        } finally {
            setIsSendingEmail(false);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm('Tem certeza que deseja anular esta fatura? Esta ação não pode ser desfeita.')) return;

        setIsCancelling(true);
        const result = await cancelInvoice(invoiceId, "Solicitado pelo usuário");
        setIsCancelling(false);

        if (result.success) {
            toast.success('Fatura anulada com sucesso.');
            window.location.reload();
        } else {
            toast.error(result.error || 'Erro ao anular fatura.');
        }
    };

    const statusText = status === 'PAID' ? 'PAGO' : (status === 'CANCELLED' ? 'ANULADO' : 'PENDENTE');
    const statusColor = status === 'PAID' ? '#16a34a' : (status === 'CANCELLED' ? '#dc2626' : '#ea580c');

    return (
        <div className="toolbar no-print">
            <style jsx>{`
                .toolbar {
                    width: 210mm;
                    margin: 0 auto 20px auto;
                    background: white;
                    padding: 12px 20px;
                    border-radius: 8px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border: 1px solid #e5e7eb;
                    font-family: system-ui, -apple-system, sans-serif;
                }
                .group-left, .group-right {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .btn {
                    padding: 8px 16px;
                    border-radius: 6px;
                    font-size: 13px;
                    font-weight: 600;
                    text-decoration: none;
                    cursor: pointer;
                    border: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.2s;
                    white-space: nowrap;
                }
                .btn:active { transform: translateY(1px); }
                
                /* Voltar - Ghost Style */
                .btn-back { background: transparent; color: #374151; padding-left: 0; }
                .btn-back:hover { color: #111827; }
                
                .status-badge {
                    font-size: 11px; 
                    font-weight: 800; 
                    padding: 6px 12px; 
                    border-radius: 999px; 
                    border: 1.5px solid ${statusColor}; 
                    color: ${statusColor};
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    background: white;
                    margin-right: 8px;
                }

                .btn-primary { background: #2563eb; color: white; box-shadow: 0 1px 2px rgba(37, 99, 235, 0.3); }
                .btn-primary:hover { background: #1d4ed8; }

                .btn-whatsapp { background: #22c55e; color: white; }
                .btn-whatsapp:hover { background: #16a34a; }

                .btn-email { background: #fff; color: #475569; border: 1px solid #cbd5e1; }
                .btn-email:hover { background: #f8fafc; color: #0f172a; border-color: #94a3b8; }

                .btn-danger { background: white; color: #dc2626; border: 1px solid #fecaca; }
                .btn-danger:hover { background: #fef2f2; border-color: #dc2626; }
                
                .btn-secondary { background: #fff; color: #4b5563; border: 1px solid #d1d5db; }
                .btn-secondary:hover { background: #f9fafb; border-color: #9ca3af; color: #111827; }
                
                .icon { width: 16px; height: 16px; }

                /* MODAL STYLES - PREMIUM */
                .modal-overlay {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background-color: rgba(15, 23, 42, 0.6);
                    backdrop-filter: blur(8px);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 9999;
                    animation: fadeIn 0.2s ease-out;
                }
                .modal-content {
                    background: white; 
                    padding: 32px; 
                    width: 420px;
                    border-radius: 16px; 
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    border: 1px solid #e2e8f0;
                    animation: slideUp 0.3s ease-out;
                    display: flex;
                    flex-direction: column;
                }
                .modal-header { margin-bottom: 24px; }
                .modal-title {
                    font-size: 20px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0 0 6px 0;
                    letter-spacing: -0.5px;
                }
                .modal-subtitle {
                    font-size: 14px;
                    color: #64748b;
                    margin: 0;
                    line-height: 1.4;
                }
                .form-group { margin-bottom: 24px; }
                .form-label { 
                    display: block; 
                    font-size: 12px; 
                    margin-bottom: 8px; 
                    font-weight: 700; 
                    color: #475569; 
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .form-input {
                    width: 100%; 
                    padding: 12px 16px; 
                    border: 1px solid #cbd5e1; 
                    border-radius: 10px;
                    box-sizing: border-box;
                    font-size: 15px;
                    color: #0f172a;
                    outline: none;
                    transition: all 0.2s;
                    background: #f8fafc;
                }
                .form-input:focus {
                    border-color: #2563eb;
                    background: white;
                    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
                }
                .form-input::placeholder { color: #94a3b8; }
                
                .modal-actions { 
                    display: flex; 
                    justify-content: flex-end; 
                    gap: 12px; 
                    margin-top: 8px;
                }
                .btn-modal-cancel {
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-weight: 600;
                    background: transparent;
                    color: #64748b;
                    border: 1px solid transparent;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-size: 14px;
                }
                .btn-modal-cancel:hover { background: #f1f5f9; color: #334155; }
                
                .btn-modal-send {
                    padding: 10px 24px;
                    border-radius: 8px;
                    font-weight: 600;
                    background: #2563eb;
                    color: white;
                    border: none;
                    cursor: pointer;
                    box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.3);
                    transition: all 0.2s;
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .btn-modal-send:hover { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 6px 10px -2px rgba(37, 99, 235, 0.4); }
                .btn-modal-send:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }

                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideUp { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
            `}</style>

            <div className="group-left">
                <Link href="/vendas/historico" className="btn btn-back">
                    &larr; Voltar
                </Link>
            </div>

            <div className="group-right">
                <span className="status-badge">
                    {statusText}
                </span>

                <button onClick={handlePrint} className="btn btn-primary" type="button">
                    <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                    Imprimir
                </button>

                <button
                    onClick={handleSavePDF}
                    className="btn btn-secondary"
                    type="button"
                    title="Salvar como PDF"
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <svg className="animate-spin icon" style={{ animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                        <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    )}
                    {isSaving ? 'Salvando...' : 'Salvar PDF'}
                </button>

                <a
                    href={`https://wa.me/${customerPhone || ''}?text=Olá,%20segue%20a%20Fatura%20${invoiceNo}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp"
                >
                    <svg className="icon" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                    WhatsApp
                </a>

                <button
                    onClick={handleOpenEmailModal}
                    className="btn btn-email"
                    type="button"
                >
                    <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                    E-mail
                </button>

                {status !== 'CANCELLED' && (
                    <button
                        onClick={handleCancel}
                        className="btn btn-danger"
                        disabled={isCancelling}
                        type="button"
                    >
                        <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {isCancelling ? 'Anulando...' : 'Anular'}
                    </button>
                )}
            </div>

            {showEmailModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3 className="modal-title">Enviar por Email</h3>
                            <p className="modal-subtitle">Envie esta fatura em formato PDF diretamente para seu cliente.</p>
                        </div>

                        <form onSubmit={handleSendEmail}>
                            <div className="form-group">
                                <label className="form-label">Email do Destinatário</label>
                                <input
                                    type="email"
                                    required
                                    className="form-input"
                                    value={emailAddress}
                                    onChange={e => setEmailAddress(e.target.value)}
                                    placeholder="nome@exemplo.com"
                                    autoFocus
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowEmailModal(false)} className="btn-modal-cancel" disabled={isSendingEmail}>
                                    Cancelar
                                </button>
                                <button type="submit" disabled={isSendingEmail} className="btn-modal-send">
                                    {isSendingEmail ? (
                                        <>
                                            <svg className="animate-spin" style={{ width: '16px', height: '16px' }} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            Enviar Fatura
                                            <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

