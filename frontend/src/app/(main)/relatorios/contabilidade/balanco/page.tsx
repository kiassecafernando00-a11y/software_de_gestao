'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    Printer,
    ChevronLeft,
    Download,
    FileSpreadsheet,
    Loader2,
    TrendingUp,
    Shield,
    Activity,
    Calendar,
    Briefcase,
    FileText,
    RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { exportToExcel } from '@/lib/export';
import { toast } from 'sonner';
import type { SystemConfig } from '@prisma/client';

export default function BalancoPage() {
    const router = useRouter();
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState<any>(null);
    const [company, setCompany] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [xlsLoading, setXlsLoading] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany);
    }, []);

    useEffect(() => {
        setLoading(true);
        const endDate = new Date(year, 11, 31).toISOString().split('T')[0];
        fetch(`/api/relatorios/contabilidade?type=balance_sheet&endDate=${endDate}`)
            .then(res => res.json())
            .then(setData)
            .finally(() => setLoading(false));
    }, [year]);

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!printRef.current) return;
        setPdfLoading(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 10,
                filename: `Balanco_Patrimonial_${year}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' }
            };
            await html2pdf().set(opt).from(printRef.current).save();
            toast.success('PDF guardado com sucesso!');
        } catch { toast.error('Erro ao gerar PDF.'); }
        finally { setPdfLoading(false); }
    };

    const handleSaveExcel = async () => {
        if (!data) return;
        setXlsLoading(true);
        try {
            const assetRows = (data.assets.accounts || data.assets.breakdown || []).map((i: any) => ({ grupo: 'ACTIVO', descricao: i.name, valor: i.balance || i.value || 0 }));
            const liabRows = (data.liabilities.accounts || data.liabilities.breakdown || []).map((i: any) => ({ grupo: 'PASSIVO', descricao: i.name, valor: i.balance || i.value || 0 }));
            const eqRows = (data.equity.accounts || data.equity.breakdown || []).map((i: any) => ({ grupo: 'CAPITAL', descricao: i.name, valor: i.balance || i.value || 0 }));
            await exportToExcel({
                filename: `Balanco_Patrimonial_${year}`,
                companyName: company?.companyName,
                sheets: [{ sheetName: `Balanço ${year}`, columns: [{ header: 'Grupo', key: 'grupo', width: 15 }, { header: 'Descrição', key: 'descricao', width: 40 }, { header: 'Valor (AOA)', key: 'valor', width: 20 }], rows: [...assetRows, ...liabRows, ...eqRows] }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(circle at 10% 10%, #1e293b 0%, #020617 100%)',
            padding: '2rem 3rem',
            color: 'white',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            {/* Controls (no-print) */}
            <div className="no-print" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2.5rem',
                background: 'rgba(30, 41, 59, 0.4)',
                backdropFilter: 'blur(20px)',
                padding: '1rem 2rem',
                borderRadius: '24px',
                border: '1px solid rgba(255,255,255,0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <button
                        onClick={() => router.back()}
                        style={{
                            background: 'rgba(255,255,255,0.03)',
                            color: '#94a3b8',
                            border: '1px solid rgba(255,255,255,0.05)',
                            padding: '0.8rem 1.2rem',
                            borderRadius: '14px',
                            fontWeight: '800',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <ChevronLeft size={18} /> Voltar
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '0.6rem', borderRadius: '12px' }}>
                            <Calendar size={20} className="text-blue-400" />
                        </div>
                        <select
                            value={year}
                            onChange={e => setYear(Number(e.target.value))}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'white',
                                fontSize: '1.2rem',
                                fontWeight: '900',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                                <option key={y} value={y} style={{ color: 'black' }}>Ano Fiscal {y}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={handlePrint}
                        style={{ background: 'rgba(255,255,255,0.03)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)', padding: '0.7rem 1.2rem', borderRadius: '12px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    ><Printer size={16} /> Imprimir</button>
                    <button onClick={handleSaveExcel} disabled={xlsLoading}
                        style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '0.7rem 1.2rem', borderRadius: '12px', fontWeight: '800', fontSize: '0.82rem', cursor: xlsLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: xlsLoading ? 0.7 : 1 }}
                    >{xlsLoading ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />} Excel</button>
                    <button onClick={handleSavePDF} disabled={pdfLoading}
                        style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white', border: 'none', padding: '0.7rem 1.4rem', borderRadius: '12px', fontWeight: '900', fontSize: '0.82rem', cursor: pdfLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(239,68,68,0.3)', opacity: pdfLoading ? 0.7 : 1 }}
                    >{pdfLoading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Guardar PDF</button>
                </div>
            </div>

            {/* Report Container */}
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div ref={printRef} style={{
                    background: 'rgba(30, 41, 59, 0.3)',
                    backdropFilter: 'blur(40px)',
                    borderRadius: '40px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    padding: '4rem',
                    boxShadow: '0 25px 100px -20px rgba(0, 0, 0, 0.5)',
                    minHeight: '800px',
                    position: 'relative'
                }}>
                    {/* Interior Header (for Print) */}
                    <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '18px',
                                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 10px 20px rgba(59, 130, 246, 0.2)'
                            }}>
                                <Briefcase size={30} color="white" />
                            </div>
                        </div>
                        <h1 style={{
                            fontSize: '2.8rem',
                            fontWeight: '1000',
                            textTransform: 'uppercase',
                            letterSpacing: '-2px',
                            margin: 0
                        }}>Balanço Patrimonial</h1>
                        <p style={{
                            color: '#475569',
                            fontSize: '0.9rem',
                            fontWeight: '800',
                            marginTop: '0.6rem',
                            textTransform: 'uppercase',
                            letterSpacing: '3px'
                        }}>Exercício de {year} • {company?.companyName || 'Empresa Exemplo'}</p>
                    </div>

                    {loading || !data ? (
                        <div style={{ textAlign: 'center', padding: '10rem 0' }}>
                            <RefreshCw size={50} className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto 2rem' }} />
                            <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '800' }}>Compilando dados patrimoniais...</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem' }}>
                            {/* ASSETS */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <h3 style={{
                                    fontSize: '1.3rem',
                                    fontWeight: '1000',
                                    color: '#10b981',
                                    textTransform: 'uppercase',
                                    letterSpacing: '2px',
                                    borderBottom: '2px solid rgba(16, 185, 129, 0.2)',
                                    paddingBottom: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.8rem'
                                }}>
                                    <TrendingUp size={24} /> ACTIVO (Aplicações)
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {/* FIX: Using 'accounts' instead of 'breakdown' to match generateBalanceSheet API */}
                                    {(data.assets.accounts || data.assets.breakdown || []).map((item: any, i: number) => (
                                        <div key={i} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: '0.8rem 0',
                                            borderBottom: '1px solid rgba(255,255,255,0.03)'
                                        }}>
                                            <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#94a3b8' }}>{item.name}</span>
                                            <span style={{ fontSize: '1.1rem', fontWeight: '1000', fontFamily: 'monospace' }}>{formatCurrency(item.balance || item.value || 0)}</span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ marginTop: 'auto', paddingTop: '3rem' }}>
                                    <div style={{
                                        padding: '2rem 2.5rem',
                                        background: 'rgba(16, 185, 129, 0.05)',
                                        borderRadius: '24px',
                                        border: '1px solid rgba(16, 185, 129, 0.1)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{ fontWeight: '1000', fontSize: '1rem', color: '#10b981', textTransform: 'uppercase', letterSpacing: '1px' }}>TOTAL DO ACTIVO</span>
                                        <span style={{ fontSize: '2.5rem', fontWeight: '1000' }}>{formatCurrency(data.assets.total)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* LIABILITIES + EQUITY */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <h3 style={{
                                    fontSize: '1.3rem',
                                    fontWeight: '1000',
                                    color: '#f59e0b',
                                    textTransform: 'uppercase',
                                    letterSpacing: '2px',
                                    borderBottom: '2px solid rgba(245, 158, 11, 0.2)',
                                    paddingBottom: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.8rem'
                                }}>
                                    <Shield size={24} /> PASSIVO E CAPITAL
                                </h3>

                                <div>
                                    <p style={{ fontSize: '0.7rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>Passivo (Exigível)</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {(data.liabilities.accounts || data.liabilities.breakdown || []).map((item: any, i: number) => (
                                            <div key={i} style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                padding: '0.8rem 0',
                                                borderBottom: '1px solid rgba(255,255,255,0.03)'
                                            }}>
                                                <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#94a3b8' }}>{item.name}</span>
                                                <span style={{ fontSize: '1.1rem', fontWeight: '1000', fontFamily: 'monospace' }}>{formatCurrency(item.balance || item.value || 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginTop: '2rem' }}>
                                    <p style={{ fontSize: '0.7rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>CAPITAL PRÓPRIO (Estatutário)</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {(data.equity.accounts || data.equity.breakdown || []).map((item: any, i: number) => (
                                            <div key={i} style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                padding: '0.8rem 0',
                                                borderBottom: '1px solid rgba(255,255,255,0.03)'
                                            }}>
                                                <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#94a3b8' }}>{item.name}</span>
                                                <span style={{ fontSize: '1.1rem', fontWeight: '1000', fontFamily: 'monospace' }}>{formatCurrency(item.balance || item.value || 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginTop: 'auto', paddingTop: '3rem' }}>
                                    <div style={{
                                        padding: '2rem 2.5rem',
                                        background: 'rgba(245, 158, 11, 0.05)',
                                        borderRadius: '24px',
                                        border: '1px solid rgba(245, 158, 11, 0.1)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{ fontWeight: '1000', fontSize: '0.9rem', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px' }}>TOTAL ORIGENS (P+PL)</span>
                                        <span style={{ fontSize: '2.5rem', fontWeight: '1000' }}>{formatCurrency(data.liabilities.total + data.equity.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Info */}
                    {!loading && data && (
                        <div style={{ marginTop: '6rem', paddingTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem' }}>
                            <div>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Estado de Conformidade</h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                    <Activity size={16} className={data.isBalanced ? "text-emerald-500" : "text-fuchsia-500"} />
                                    <span style={{ fontWeight: '800', color: data.isBalanced ? '#10b981' : '#f43f5e' }}>{data.isBalanced ? "EQUAÇÃO BALANCEADA" : "DIVERGÊNCIA DETECTADA"}</span>
                                </div>
                            </div>
                            <div>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Metodologia</h4>
                                <p style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600', margin: 0 }}>Acumulado histórico desde abertura de exercício.</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Data de Emissão</h4>
                                <p style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '800', margin: 0 }}>{new Date().toLocaleString()}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; color: black !important; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    @page { margin: 10mm; size: auto; }
                    div[ref] { background: white !important; border: none !important; color: black !important; padding: 0 !important; box-shadow: none !important; width: 100% !important; }
                    h1, h2, h3, p, span { color: black !important; }
                    div[style*="background: rgba"] { background: transparent !important; border: 1px solid #eee !important; }
                }
            `}</style>
        </div>
    );
}
