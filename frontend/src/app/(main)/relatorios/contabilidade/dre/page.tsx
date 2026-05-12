'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    Printer,
    ChevronLeft,
    Download,
    FileSpreadsheet,
    TrendingUp,
    Zap,
    Activity,
    Calendar,
    Target,
    BarChart3,
    RefreshCw,
    PieChart,
    Loader2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { exportToExcel } from '@/lib/export';
import { toast } from 'sonner';
import type { SystemConfig } from '@prisma/client';

export default function DrePage() {
    const router = useRouter();
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState<any>(null);
    const [company, setCompany] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [xlsLoading, setXlsLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany);
    }, []);

    useEffect(() => {
        setLoading(true);
        const startDate = new Date(year, 0, 1).toISOString().split('T')[0];
        const endDate = new Date(year, 11, 31).toISOString().split('T')[0];
        fetch(`/api/relatorios/contabilidade?type=income_statement&startDate=${startDate}&endDate=${endDate}`)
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
                filename: `DRE_${year}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: ['.dre-row'] }
            };
            await html2pdf().set(opt).from(printRef.current).save();
            toast.success('PDF guardado com sucesso!');
        } catch (err) {
            toast.error('Erro ao gerar PDF.');
        } finally {
            setPdfLoading(false);
        }
    };

    const handleSaveExcel = async () => {
        if (!data) return;
        setXlsLoading(true);
        try {
            const rows: any[] = [];
            (data.revenue?.accounts || []).forEach((acc: any) => rows.push({ secao: 'Proveitos (Classe 6)', conta: acc.name, valor: acc.amount }));
            if (data.costs) rows.push({ secao: 'Custos Vendas', conta: 'Total Custos', valor: -(data.costs?.total || 0) });
            (data.expenses?.accounts || []).forEach((acc: any) => rows.push({ secao: 'Gastos (Classe 7)', conta: acc.name, valor: -(acc.amount) }));
            rows.push({ secao: '─────', conta: 'RESULTADO LÍQUIDO', valor: data.netIncome?.total || data.netIncome || 0 });
            await exportToExcel({
                filename: `DRE_${year}`,
                companyName: company?.companyName || 'Sistema de Gestão',
                sheets: [{
                    sheetName: `DRE ${year}`,
                    columns: [
                        { header: 'Secção', key: 'secao', width: 30 },
                        { header: 'Conta / Descrição', key: 'conta', width: 45 },
                        { header: 'Valor (AOA)', key: 'valor', width: 20 },
                    ],
                    rows,
                }]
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
            {/* Header Controls (no-print) */}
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

            {/* DRE Container */}
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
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
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '18px',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)'
                            }}>
                                <BarChart3 size={30} color="white" />
                            </div>
                        </div>
                        <h1 style={{
                            fontSize: '2.8rem',
                            fontWeight: '1000',
                            textTransform: 'uppercase',
                            letterSpacing: '-2px',
                            margin: 0
                        }}>Demonstração de Resultados</h1>
                        <p style={{
                            color: '#475569',
                            fontSize: '0.9rem',
                            fontWeight: '800',
                            marginTop: '0.6rem',
                            textTransform: 'uppercase',
                            letterSpacing: '3px'
                        }}>Exercício de {year} • Moeda: Kwanza (AOA)</p>
                        <p style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: '900', marginTop: '0.3rem' }}>{company?.companyName || 'Entidade Contabilística'}</p>
                    </div>

                    {loading || !data ? (
                        <div style={{ textAlign: 'center', padding: '10rem 0' }}>
                            <RefreshCw size={50} className="animate-spin" style={{ color: '#10b981', margin: '0 auto 2rem' }} />
                            <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '800' }}>Calculando fluxos de rendimento...</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {/* Revenue Section */}
                            <DreRow label="1. PROVEITOS E GANHOS (CLASSE 6)" value={data.revenue?.total || 0} bold neonColor="#10b981" />
                            <div style={{ marginLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '6px', borderLeft: '1px solid rgba(16, 185, 129, 0.1)', paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
                                {data.revenue?.accounts?.map((acc: any) => (
                                    <DreRow key={acc.code} label={acc.name} value={acc.amount} small />
                                ))}
                            </div>

                            {/* Costs Section (Simplified if not present as separate top level) */}
                            {data.costs && (
                                <DreRow label="2. CUSTO DAS VENDAS E SERVIÇOS" value={-(data.costs?.total || 0)} bold neonColor="#f43f5e" />
                            )}

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.03)', margin: '1.5rem 0' }}></div>

                            {/* Calculation for Gross Profit if not explicitly in new API structure */}
                            <DreRow
                                label="MARGEM BRUTA / RESULTADO OPERACIONAL BRUTO"
                                value={data.grossProfit?.total || (data.revenue?.total - (data.costs?.total || 0)) || 0}
                                highlighted
                            />

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.03)', margin: '1.5rem 0' }}></div>

                            {/* Expenses Section */}
                            <DreRow label="3. GASTOS E PERDAS (CLASSE 7)" value={-(data.expenses?.total || 0)} bold neonColor="#f43f5e" />
                            <div style={{ marginLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '6px', borderLeft: '1px solid rgba(244, 63, 94, 0.1)', paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
                                {data.expenses?.accounts?.map((acc: any) => (
                                    <DreRow key={acc.code} label={acc.name} value={-(acc.amount)} small />
                                ))}
                            </div>

                            {/* Taxes Section if exists */}
                            {data.taxes && (
                                <DreRow label="4. IMPOSTOS SOBRE O RENDIMENTO" value={-(data.taxes?.total || 0)} bold neonColor="#f43f5e" />
                            )}

                            {/* Final Result High Impact Card */}
                            <div style={{
                                marginTop: '4rem',
                                padding: '2.5rem 3rem',
                                borderRadius: '32px',
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    top: 0, left: 0,
                                    width: '4px', height: '100%',
                                    background: (data.netIncome?.total || data.netIncome || 0) >= 0 ? '#10b981' : '#f43f5e',
                                    boxShadow: `0 0 20px ${(data.netIncome?.total || data.netIncome || 0) >= 0 ? '#10b981' : '#f43f5e'}`
                                }}></div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{
                                        width: '50px',
                                        height: '50px',
                                        borderRadius: '16px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Target size={24} color={(data.netIncome?.total || data.netIncome || 0) >= 0 ? '#10b981' : '#f43f5e'} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: '1000', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>RESULTADO LÍQUIDO DO EXERCÍCIO</h3>
                                        <p style={{ fontSize: '0.7rem', color: '#475569', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px', marginTop: '4px' }}>Após deduções e amortizações acumuladas</p>
                                    </div>
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <span style={{
                                        fontSize: '3.5rem',
                                        fontWeight: '1000',
                                        letterSpacing: '-3px',
                                        color: (data.netIncome?.total || data.netIncome || 0) >= 0 ? 'white' : '#f43f5e'
                                    }}>
                                        {formatCurrency(data.netIncome?.total || data.netIncome || 0)}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.2rem' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: (data.netIncome?.total || data.netIncome || 0) >= 0 ? '#10b981' : '#f43f5e' }}></div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: '900', color: '#475569' }}>MODALIDADE MENSAL / ANUAL</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Info */}
                    {!loading && data && (
                        <div style={{ marginTop: '6rem', paddingTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem' }}>
                            <div>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Margem de Lucro</h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                    <PieChart size={16} className="text-blue-500" />
                                    <span style={{ fontWeight: '800', color: 'white' }}>{data.profitMargin || 'Buscando...'}</span>
                                </div>
                            </div>
                            <div>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Período Contábil</h4>
                                <p style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '800', margin: 0 }}>01 JAN {year} - 31 DEZ {year}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h4 style={{ color: '#475569', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem' }}>Certificado Digital</h4>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                    <Activity size={14} className="text-emerald-500" />
                                    <span style={{ color: '#10b981', fontSize: '0.7rem', fontWeight: '900' }}>AGT VALIDATED ENTRY</span>
                                </div>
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
                    div[style*="background: linear-gradient"] { background: #f0f0f0 !important; }
                }
            `}</style>
        </div>
    );
}

function DreRow({ label, value, bold, highlighted, neonColor, small }: any) {
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: highlighted ? '1.5rem 2rem' : '0.6rem 0',
            borderRadius: highlighted ? '20px' : '0',
            background: highlighted ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
            border: highlighted ? '1px solid rgba(59, 130, 246, 0.15)' : 'none'
        }}>
            <span style={{
                fontSize: highlighted ? '1.1rem' : small ? '0.85rem' : '0.95rem',
                fontWeight: bold || highlighted ? '900' : '700',
                color: highlighted ? 'white' : small ? '#64748b' : '#94a3b8',
                textTransform: bold || highlighted ? 'uppercase' : 'none',
                letterSpacing: bold || highlighted ? '0.5px' : '0'
            }}>{label}</span>
            <span style={{
                fontSize: highlighted ? '1.8rem' : small ? '1rem' : '1.2rem',
                fontWeight: '1000',
                fontFamily: 'monospace',
                color: neonColor ? neonColor : value < 0 ? '#f43f5e' : (value > 0 && highlighted) ? '#10b981' : 'white',
                letterSpacing: highlighted ? '-1px' : '0'
            }}>
                {value < 0 ? `(${formatCurrency(Math.abs(value))})` : formatCurrency(value)}
            </span>
        </div>
    );
}
