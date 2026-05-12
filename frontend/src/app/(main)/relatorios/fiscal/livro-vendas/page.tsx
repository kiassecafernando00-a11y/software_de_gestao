'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, ChevronLeft, Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import type { SystemConfig } from '@prisma/client';

export default function LivroVendasPage() {
    const [selectedDate, setSelectedDate] = useState<{ month: number; year: number }>({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });
    const [items, setItems] = useState<any[]>([]);
    const [company, setCompany] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany);
    }, []);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/reports/fiscal/sales-book?month=${selectedDate.month}&year=${selectedDate.year}`)
            .then(res => res.json())
            .then(setItems)
            .finally(() => setLoading(false));
    }, [selectedDate]);

    const formatCurrency = (val: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    const handlePrint = () => window.print();
    const [pdfLoading, setPdfLoading] = useState(false);
    const [xlsLoading, setXlsLoading] = useState(false);

    const handleSavePDF = async () => {
        if (!printRef.current) return;
        setPdfLoading(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 5,
                filename: `Livro_Vendas_${selectedDate.month}_${selectedDate.year}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' }
            };
            await html2pdf().set(opt).from(printRef.current).save();
            toast.success('PDF guardado com sucesso!');
        } catch { toast.error('Erro ao salvar PDF.'); }
        finally { setPdfLoading(false); }
    };

    const handleSaveExcel = async () => {
        setXlsLoading(true);
        try {
            const mesNome = new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' });
            await exportToExcel({
                filename: `Livro_Vendas_${selectedDate.month}_${selectedDate.year}`,
                companyName: company?.companyName,
                sheets: [{
                    sheetName: `Livro Vendas ${mesNome}`,
                    columns: [
                        { header: 'Data', key: 'date', width: 14 },
                        { header: 'Nº Fatura', key: 'invoiceNo', width: 16 },
                        { header: 'Cliente', key: 'clientName', width: 35 },
                        { header: 'NIF', key: 'clientNif', width: 16 },
                        { header: 'Total Bruto (AOA)', key: 'totalGross', width: 20 },
                        { header: 'Base Incidência (AOA)', key: 'totalNet', width: 22 },
                        { header: 'Imposto (AOA)', key: 'totalTax', width: 18 },
                        { header: 'Isento (AOA)', key: 'totalExempt', width: 18 },
                        { header: 'Motivo Isenção', key: 'exemptionReason', width: 25 },
                    ],
                    rows: items.map(r => ({ ...r, date: new Date(r.date).toLocaleDateString('pt-AO') })),
                    totals: { date: 'TOTAIS', clientName: '', invoiceNo: '', clientNif: '', totalGross: items.reduce((s, i) => s + i.totalGross, 0), totalNet: items.reduce((s, i) => s + i.totalNet, 0), totalTax: items.reduce((s, i) => s + i.totalTax, 0), totalExempt: items.reduce((s, i) => s + i.totalExempt, 0), exemptionReason: '' }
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
                <Button onClick={handleSavePDF} disabled={pdfLoading} variant="outline" style={{ display: 'flex', gap: '8px' }}>{pdfLoading ? '...' : <><Download size={18} /> PDF</>}</Button>
                <Button onClick={handleSaveExcel} disabled={xlsLoading} style={{ display: 'flex', gap: '8px', background: '#166534', color: 'white' }}>{xlsLoading ? '...' : <><FileSpreadsheet size={18} /> Excel</>}</Button>
                <Button onClick={handlePrint} style={{ display: 'flex', gap: '8px', background: '#333', color: 'white' }}><Printer size={18} /> Imprimir</Button>
            </div>

            <style>{`
                    td, th { padding: 2px 4px !important; border-color: #000 !important; color: #000 !important; font-size: 10px !important; }
                    th { font-weight: 800 !important; background-color: #f3f4f6 !important; }
                    h1 { font-size: 18px !important; margin-bottom: 5px !important; }
                    p { margin: 2px 0 !important; font-size: 10px !important; }
                    .print-container { padding: 10mm !important; }
                    @media print {
                        @page { size: landscape; margin: 5mm; }
                        body { -webkit-print-color-adjust: exact; }
                    }
                    .print-container *, .print-container { border-color: #000 !important; }
                    .print-container tr { page-break-inside: avoid; page-break-after: auto; }
                    .print-container td, .print-container th { white-space: normal; vertical-align: top; word-break: break-all; }
                `}</style>
            <div ref={printRef} className="print-container" style={{
                width: '297mm',
                margin: '0 auto',
                background: 'white',
                padding: '15mm',
                minHeight: '210mm',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                color: '#1e293b',
                fontFamily: "'Inter', sans-serif"
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '2px solid #0f172a', paddingBottom: '10px' }}>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 900, margin: 0, color: '#0f172a' }}>{company?.companyName || 'Sua Empresa'}</h2>
                        <p style={{ margin: '2px 0', fontSize: '10px', color: '#64748b' }}>NIF: {company?.nif || '—'} | {company?.address || '—'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h1 style={{ fontSize: '20px', fontWeight: 900, margin: 0, color: '#0f172a', letterSpacing: '-1px' }}>LIVRO DE REGISTRO DE VENDAS</h1>
                        <p style={{ margin: '2px 0', fontSize: '10px', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase' }}>
                            PERÍODO: {new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8' }}>Carregando registros...</div>
                ) : (
                    <table style={{ width: '100%', fontSize: '9px', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid #0f172a', background: '#f8fafc' }}>
                                <th style={{ padding: '8px 4px', textAlign: 'left', width: '70px', fontSize: '8px', textTransform: 'uppercase' }}>Data</th>
                                <th style={{ padding: '8px 4px', textAlign: 'left', width: '100px', fontSize: '8px', textTransform: 'uppercase' }}>Fatura</th>
                                <th style={{ padding: '8px 4px', textAlign: 'left', fontSize: '8px', textTransform: 'uppercase' }}>Cliente</th>
                                <th style={{ padding: '8px 4px', textAlign: 'left', width: '90px', fontSize: '8px', textTransform: 'uppercase' }}>NIF</th>
                                <th style={{ padding: '8px 4px', textAlign: 'right', width: '100px', fontSize: '8px', textTransform: 'uppercase' }}>Gross Total</th>
                                <th style={{ padding: '8px 4px', textAlign: 'right', width: '100px', fontSize: '8px', textTransform: 'uppercase' }}>Base</th>
                                <th style={{ padding: '8px 4px', textAlign: 'right', width: '80px', fontSize: '8px', textTransform: 'uppercase' }}>Imposto</th>
                                <th style={{ padding: '8px 4px', textAlign: 'right', width: '80px', fontSize: '8px', textTransform: 'uppercase' }}>Isento</th>
                                <th style={{ padding: '8px 4px', textAlign: 'left', width: '120px', fontSize: '8px', textTransform: 'uppercase' }}>Motivo Isenção</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((row, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '6px 4px' }}>{new Date(row.date).toLocaleDateString()}</td>
                                    <td style={{ padding: '6px 4px', fontWeight: 700 }}>{row.invoiceNo}</td>
                                    <td style={{ padding: '6px 4px' }}>{row.clientName?.substring(0, 45)}</td>
                                    <td style={{ padding: '6px 4px' }}>{row.clientNif}</td>
                                    <td style={{ padding: '6px 4px', textAlign: 'right', fontWeight: 700 }}>{formatCurrency(row.totalGross)}</td>
                                    <td style={{ padding: '6px 4px', textAlign: 'right' }}>{formatCurrency(row.totalNet)}</td>
                                    <td style={{ padding: '6px 4px', textAlign: 'right' }}>{formatCurrency(row.totalTax)}</td>
                                    <td style={{ padding: '6px 4px', textAlign: 'right' }}>{formatCurrency(row.totalExempt)}</td>
                                    <td style={{ padding: '6px 4px', fontSize: '8px', color: '#64748b' }}>{row.exemptionReason !== '-' ? row.exemptionReason.substring(0, 25) : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr style={{ borderTop: '2px solid #0f172a', fontWeight: '900', background: '#f8fafc' }}>
                                <td colSpan={4} style={{ padding: '10px 4px', textAlign: 'right', fontSize: '10px' }}>TOTAIS ACUMULADOS</td>
                                <td style={{ padding: '10px 4px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(items.reduce((sum, item) => sum + item.totalGross, 0))}</td>
                                <td style={{ padding: '10px 4px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(items.reduce((sum, item) => sum + item.totalNet, 0))}</td>
                                <td style={{ padding: '10px 4px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(items.reduce((sum, item) => sum + item.totalTax, 0))}</td>
                                <td style={{ padding: '10px 4px', textAlign: 'right', fontSize: '11px' }}>{formatCurrency(items.reduce((sum, item) => sum + item.totalExempt, 0))}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                )}

                <div style={{ marginTop: 'auto', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9px', color: '#94a3b8' }}>
                    <div>Folha Validada pela AGT | Software nº 000/2025</div>
                    <div>Página 1 de 1</div>
                </div>
            </div>
        </div>
    );
}
