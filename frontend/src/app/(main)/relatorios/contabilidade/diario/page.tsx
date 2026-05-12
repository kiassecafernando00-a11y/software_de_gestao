'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    Printer,
    ChevronLeft,
    Download,
    FileSpreadsheet,
    Loader2,
    Book,
    Calendar,
    Activity,
    FileText,
    RefreshCw,
    ShieldCheck,
    Building2,
    Globe
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { exportToExcel } from '@/lib/export';
import { toast } from 'sonner';

export default function DiarioPage() {
    const router = useRouter();
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState<any[]>([]);
    const [company, setCompany] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [xlsLoading, setXlsLoading] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany);
    }, []);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/reports/accounting/ledger?year=${year}`)
            .then(res => res.json())
            .then(setData)
            .finally(() => setLoading(false));
    }, [year]);

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!printRef.current) return;
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 0,
                filename: `Diario_Geral_${year}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };
            await html2pdf().set(opt).from(printRef.current).save();
            toast.success('PDF guardado com sucesso!');
        } catch { toast.error('Erro ao gerar PDF.'); }
    };

    const handleSaveExcel = async () => {
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `Diario_Geral_${year}`,
                companyName: company?.companyName,
                sheets: [{
                    sheetName: `Diário ${year}`,
                    columns: [
                        { header: 'Data', key: 'date', width: 14 },
                        { header: 'Conta', key: 'account', width: 35 },
                        { header: 'Descrição', key: 'description', width: 40 },
                        { header: 'Débito (AOA)', key: 'debit', width: 20 },
                        { header: 'Crédito (AOA)', key: 'credit', width: 20 },
                    ],
                    rows: data.map(r => ({ ...r, date: new Date(r.date).toLocaleDateString('pt-AO') })),
                    totals: { date: 'TOTAIS', account: '', description: '', debit: data.reduce((s, r) => s + (r.debit || 0), 0), credit: data.reduce((s, r) => s + (r.credit || 0), 0) }
                }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: '#020617',
            color: 'white',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            {/* Header Controls (no-print) */}
            <div className="no-print" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.5rem 3rem',
                background: 'rgba(15, 23, 42, 0.8)',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                position: 'sticky',
                top: 0,
                zIndex: 100
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <button
                        onClick={() => router.back()}
                        style={{
                            background: 'rgba(255,255,255,0.03)',
                            color: '#94a3b8',
                            border: '1px solid rgba(255,255,255,0.05)',
                            padding: '0.6rem 1rem',
                            borderRadius: '10px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s'
                        }}
                    >
                        <ChevronLeft size={18} /> Voltar
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ background: 'rgba(139, 92, 246, 0.15)', padding: '0.5rem', borderRadius: '8px' }}>
                            <Calendar size={20} style={{ color: '#8b5cf6' }} />
                        </div>
                        <select
                            value={year}
                            onChange={e => setYear(Number(e.target.value))}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'white',
                                fontSize: '1.1rem',
                                fontWeight: '700',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            {[2023, 2024, 2025, 2026].map(y => (
                                <option key={y} value={y} style={{ color: 'black' }}>Exercício {y}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleSavePDF} className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all">
                        <Download size={18} /> Exportar PDF
                    </button>
                    <button onClick={handleSaveExcel} disabled={xlsLoading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '0.625rem 1.25rem', borderRadius: '0.75rem', fontWeight: '700', cursor: xlsLoading ? 'not-allowed' : 'pointer', opacity: xlsLoading ? 0.7 : 1 }}>
                        {xlsLoading ? <Loader2 size={18} className="animate-spin" /> : <FileSpreadsheet size={18} />} Excel
                    </button>
                    <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all">
                        <Printer size={18} /> Imprimir A4
                    </button>
                </div>
            </div>

            {/* A4 Preview Wrapper */}
            <div style={{ padding: '3rem 0' }}>
                <div ref={printRef} className="print-container" style={{
                    width: '210mm',
                    minHeight: '297mm',
                    margin: '0 auto',
                    background: 'white',
                    color: '#1e293b',
                    padding: '20mm',
                    boxShadow: '0 0 50px rgba(0,0,0,0.3)',
                    position: 'relative',
                    boxSizing: 'border-box'
                }}>
                    {/* Premium Header Decoration */}
                    <div className="print-header-bg" style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '5mm',
                        background: 'linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)'
                    }}></div>

                    {/* Branding Section */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15mm' }}>
                        <div style={{ display: 'flex', gap: '5mm', alignItems: 'center' }}>
                            <div style={{
                                width: '15mm',
                                height: '15mm',
                                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                                borderRadius: '4mm',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white'
                            }}>
                                <Book size={32} />
                            </div>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '20pt', fontWeight: '900', letterSpacing: '-1px', color: '#1e1b4b' }}>DIÁRIO GERAL</h1>
                                <p style={{ margin: 0, fontSize: '9pt', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>Relatórios Contabilísticos • {year}</p>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '12pt', fontWeight: '900', color: '#1e1b4b' }}>{company?.companyName || 'SISTEMA DE GESTÃO'}</div>
                            <div style={{ fontSize: '8pt', color: '#64748b', marginTop: '1mm' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1mm', justifyContent: 'flex-end' }}>
                                    <Globe size={10} /> {company?.website || 'www.mundocriativo.ao'}
                                </div>
                                <div>NIF: {company?.nif || '5000000000'}</div>
                                <div>{company?.address || 'Luanda, Angola'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Report Status Bar */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        background: '#f8fafc',
                        padding: '4mm 6mm',
                        borderRadius: '3mm',
                        border: '1px solid #e2e8f0',
                        marginBottom: '10mm'
                    }}>
                        <div>
                            <span style={{ fontSize: '7pt', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Data de Emissão</span>
                            <div style={{ fontSize: '9pt', fontWeight: 'bold' }}>{new Date().toLocaleDateString('pt-AO')}</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '7pt', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Exercício Fiscal</span>
                            <div style={{ fontSize: '9pt', fontWeight: 'bold' }}>{year}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '7pt', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Certificação</span>
                            <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#059669', display: 'flex', alignItems: 'center', gap: '1mm' }}>
                                <ShieldCheck size={14} /> Soft. Validado AGT
                            </div>
                        </div>
                    </div>

                    {/* Main Table */}
                    <div style={{ minHeight: '180mm' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #1e293b' }}>
                                    <th style={{ textAlign: 'left', padding: '3mm 2mm', fontSize: '8pt', color: '#64748b' }}>DATA</th>
                                    <th style={{ textAlign: 'left', padding: '3mm 2mm', fontSize: '8pt', color: '#64748b' }}>CONTA / DESCRIÇÃO</th>
                                    <th style={{ textAlign: 'right', padding: '3mm 2mm', fontSize: '8pt', color: '#64748b' }}>DÉBITO</th>
                                    <th style={{ textAlign: 'right', padding: '3mm 2mm', fontSize: '8pt', color: '#64748b' }}>CRÉDITO</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center', padding: '20mm' }}>
                                            <RefreshCw className="animate-spin" size={24} style={{ color: '#6366f1', margin: '0 auto' }} />
                                            <p style={{ marginTop: '5mm', fontSize: '9pt', color: '#64748b' }}>Carregando dados...</p>
                                        </td>
                                    </tr>
                                ) : data.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center', padding: '20mm', color: '#64748b', fontSize: '10pt' }}>
                                            Nenhum lançamento encontrado para este exercício.
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((row, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '3mm 2mm', fontSize: '8pt', fontWeight: 'bold', color: '#64748b' }}>
                                                {new Date(row.date).toLocaleDateString('pt-AO')}
                                            </td>
                                            <td style={{ padding: '3mm 2mm' }}>
                                                <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#1e293b' }}>{row.account}</div>
                                                <div style={{ fontSize: '7pt', color: '#94a3b8', textTransform: 'uppercase' }}>{row.description}</div>
                                            </td>
                                            <td style={{ padding: '3mm 2mm', textAlign: 'right', fontSize: '9pt', fontWeight: 'bold', color: row.debit > 0 ? '#1e293b' : '#cbd5e1' }}>
                                                {row.debit > 0 ? formatCurrency(row.debit) : '0,00'}
                                            </td>
                                            <td style={{ padding: '3mm 2mm', textAlign: 'right', fontSize: '9pt', fontWeight: 'bold', color: row.credit > 0 ? '#1e293b' : '#cbd5e1' }}>
                                                {row.credit > 0 ? formatCurrency(row.credit) : '0,00'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals Section */}
                    <div style={{ marginTop: '10mm', borderTop: '2px solid #1e293b', paddingTop: '5mm' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20mm' }}>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: '8pt', color: '#64748b', textTransform: 'uppercase' }}>Total Débitos</span>
                                <div style={{ fontSize: '14pt', fontWeight: '900', color: '#1e293b' }}>
                                    {formatCurrency(data.reduce((s, r) => s + (r.debit || 0), 0))}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: '8pt', color: '#64748b', textTransform: 'uppercase' }}>Total Créditos</span>
                                <div style={{ fontSize: '14pt', fontWeight: '900', color: '#1e293b' }}>
                                    {formatCurrency(data.reduce((s, r) => s + (r.credit || 0), 0))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Authenticity Seal */}
                    <div style={{
                        marginTop: '20mm',
                        padding: '5mm',
                        border: '1px dashed #cbd5e1',
                        borderRadius: '4mm',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '3mm'
                    }}>
                        <Activity size={18} className="text-indigo-500" />
                        <span style={{ fontSize: '8pt', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Divergência de Saldos: {Math.abs(data.reduce((s, r) => s + (r.debit - r.credit), 0)) < 0.01 ? "Nenhuma (Totalmente Conciliado)" : "Em Análise"}
                        </span>
                    </div>

                    {/* Footer Info */}
                    <div style={{
                        position: 'absolute',
                        bottom: '10mm',
                        left: '20mm',
                        right: '20mm',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '7pt',
                        color: '#94a3b8',
                        borderTop: '1px solid #f1f5f9',
                        paddingTop: '3mm'
                    }}>
                        <div>SISTEMA DE GESTÃO INTEGRADO • {new Date().getFullYear()}</div>
                        <div>Página 1 de 1</div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; margin: 0 !important; padding: 0 !important; }
                    .print-container { 
                        box-shadow: none !important; 
                        margin: 0 !important; 
                        padding: 15mm !important; 
                        width: 210mm !important;
                    }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    @page { margin: 0; size: A4; }
                }
            `}</style>
        </div>
    );
}
