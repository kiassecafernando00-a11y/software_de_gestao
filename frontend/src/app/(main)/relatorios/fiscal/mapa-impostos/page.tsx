'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, ChevronLeft, Download, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import type { SystemConfig } from '@prisma/client';

export default function MapaImpostosPage() {
    const [selectedDate, setSelectedDate] = useState<{ month: number; year: number }>({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });
    const [data, setData] = useState<any>(null);
    const [company, setCompany] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany);
    }, []);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/reports/fiscal/tax-map?month=${selectedDate.month}&year=${selectedDate.year}`)
            .then(res => res.json())
            .then(setData)
            .finally(() => setLoading(false));
    }, [selectedDate]);

    const formatCurrency = (val: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    const totals = data?.breakdown?.reduce((acc: any, item: any) => ({
        total: acc.total + (item.total || 0),
        base: acc.base + (item.base || 0),
        tax: acc.tax + (item.tax || 0)
    }), { total: 0, base: 0, tax: 0 }) || { total: 0, base: 0, tax: 0 };
    const handlePrint = () => window.print();
    const [xlsLoading, setXlsLoading] = useState(false);
    const handleSavePDF = async () => {
        if (!printRef.current) return;
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 10,
                filename: `Mapa_Impostos_${selectedDate.month}_${selectedDate.year}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' }
            };
            await html2pdf().set(opt).from(printRef.current).save();
            toast.success('PDF guardado!');
        } catch { toast.error('Erro ao salvar PDF.'); }
    };

    const handleSaveExcel = async () => {
        if (!data) return;
        setXlsLoading(true);
        try {
            const mesNome = new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' });
            await exportToExcel({
                filename: `Mapa_Impostos_${selectedDate.month}_${selectedDate.year}`,
                companyName: company?.companyName,
                sheets: [{
                    sheetName: `Mapa IVA ${mesNome}`,
                    columns: [
                        { header: 'Designação / Taxa', key: 'name', width: 30 },
                        { header: 'Incidência (AOA)', key: 'total', width: 22 },
                        { header: 'Base (AOA)', key: 'base', width: 20 },
                        { header: 'Imposto (AOA)', key: 'tax', width: 20 },
                    ],
                    rows: data.breakdown || [],
                    totals: { name: 'TOTAL GERAL', total: totals.total, base: totals.base, tax: totals.tax }
                }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6', color: '#1f2937', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <div className="no-print" style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link href="/relatorios">
                    <Button variant="outline" style={{ display: 'flex', gap: '5px' }}>
                        <ChevronLeft size={16} /> Voltar
                    </Button>
                </Link>
                <div style={{ flex: 1 }} />
                <div style={{ display: 'flex', gap: '10px', background: 'white', padding: '5px', borderRadius: '8px' }}>
                    <select value={selectedDate.month} onChange={e => setSelectedDate(prev => ({ ...prev, month: Number(e.target.value) }))} style={{ border: 'none', fontWeight: 'bold' }}>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(2000, m - 1, 1).toLocaleString('pt-AO', { month: 'long' })}</option>
                        ))}
                    </select>
                    <select value={selectedDate.year} onChange={e => setSelectedDate(prev => ({ ...prev, year: Number(e.target.value) }))} style={{ border: 'none', fontWeight: 'bold' }}>
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
                <Button onClick={handleSavePDF} variant="outline" style={{ display: 'flex', gap: '8px' }}><Download size={18} /> PDF</Button>
                <Button onClick={handleSaveExcel} disabled={xlsLoading} style={{ display: 'flex', gap: '8px', background: '#166534', color: 'white' }}><FileSpreadsheet size={18} /> {xlsLoading ? '...' : 'Excel'}</Button>
                <Button onClick={handlePrint} style={{ display: 'flex', gap: '8px', background: '#333', color: 'white' }}><Printer size={18} /> Imprimir</Button>
            </div>

            <div ref={printRef} style={{
                maxWidth: '210mm',
                margin: '0 auto',
                background: 'white',
                padding: '20mm',
                minHeight: '277mm',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                color: '#1e293b',
                fontFamily: "'Inter', sans-serif"
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '2px solid #0f172a', paddingBottom: '20px' }}>
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: 900, margin: 0, color: '#0f172a' }}>{company?.companyName || 'Sua Empresa'}</h2>
                        <p style={{ margin: '5px 0', fontSize: '11px', color: '#64748b' }}>NIF: {company?.nif || '—'}</p>
                        <p style={{ margin: '2px 0', fontSize: '11px', color: '#64748b' }}>{company?.address || '—'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0, color: '#0f172a', letterSpacing: '-1px' }}>MAPA DE IVA</h1>
                        <p style={{ margin: '5px 0', fontSize: '12px', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase' }}>
                            {new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                </div>

                {loading || !data ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8' }}>Carregando dados fiscais...</div>
                ) : (
                    <div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                            <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '10px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>IVA LIQUIDADO (VENDAS)</h3>
                                <div style={{ fontSize: '24px', fontWeight: 900, color: '#0f172a' }}>{formatCurrency(data.summary.totalLiquidado)}</div>
                            </div>
                            <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '10px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>TOTAL INCIDÊNCIA</h3>
                                <div style={{ fontSize: '24px', fontWeight: 900, color: '#0f172a' }}>{formatCurrency(data.summary.baseIncidence)}</div>
                            </div>
                        </div>

                        <h3 style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px', marginBottom: '20px' }}>DETALHAMENTO POR TAXA</h3>

                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #0f172a' }}>
                                    <th style={{ padding: '12px 10px', textAlign: 'left', fontSize: '10px', textTransform: 'uppercase', fontWeight: 800 }}>Designação / Taxa</th>
                                    <th style={{ padding: '12px 10px', textAlign: 'right', fontSize: '10px', textTransform: 'uppercase', fontWeight: 800 }}>Incidência</th>
                                    <th style={{ padding: '12px 10px', textAlign: 'right', fontSize: '10px', textTransform: 'uppercase', fontWeight: 800 }}>Base</th>
                                    <th style={{ padding: '12px 10px', textAlign: 'right', fontSize: '10px', textTransform: 'uppercase', fontWeight: 800 }}>Imposto</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.breakdown.map((item: any, i: number) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '12px 10px', fontSize: '11px', fontWeight: 700 }}>{item.name}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(item.total || 0)}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(item.base)}</td>
                                        <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px', fontWeight: 900 }}>{formatCurrency(item.tax)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr style={{ borderTop: '2px solid #0f172a', fontWeight: '900', background: '#f8fafc' }}>
                                    <td style={{ padding: '12px 10px', fontSize: '11px' }}>TOTAL GERAL</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(totals.total)}</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(totals.base)}</td>
                                    <td style={{ padding: '12px 10px', textAlign: 'right', fontSize: '11px', color: '#3b82f6' }}>{formatCurrency(totals.tax)}</td>
                                </tr>
                            </tfoot>
                        </table>

                        <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', paddingTop: '50px' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ borderBottom: '1px solid #0f172a', marginBottom: '8px', height: '40px' }}></div>
                                <p style={{ fontSize: '10px', margin: 0, fontWeight: 700 }}>O Responsável</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ borderBottom: '1px solid #0f172a', marginBottom: '8px', height: '40px' }}></div>
                                <p style={{ fontSize: '10px', margin: 0, fontWeight: 700 }}>Contabilista Certificado</p>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', fontSize: '9px', color: '#94a3b8', textAlign: 'center' }}>
                    Processado por programa validado nº 000/AGT/2025 | {company?.companyName}
                </div>
            </div>
            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; margin: 0; padding: 0; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    @page { size: A4; margin: 0; }
                    div[ref] { box-shadow: none !important; border: none !important; width: 100% !important; height: auto !important; }
                }
            `}</style>
        </div>
    );
}
