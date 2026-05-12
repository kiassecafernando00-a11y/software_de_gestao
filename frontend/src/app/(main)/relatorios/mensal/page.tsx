'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, ChevronLeft, Download, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import type { SystemConfig } from '@prisma/client';

export default function RelatorioMensalPage() {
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
        async function fetchData() {
            setLoading(true);
            try {
                const res = await fetch(`/api/reports/monthly-detailed?month=${selectedDate.month}&year=${selectedDate.year}`);
                if (res.ok) {
                    const data = await res.json();
                    setItems(data);
                } else {
                    setItems([]);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [selectedDate]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!printRef.current) return;
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 5,
                filename: `Relatorio_Mensal_${selectedDate.month}_${selectedDate.year}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.break-avoid'] }
            };

            const originalStyle = printRef.current.style.cssText;
            printRef.current.style.maxWidth = '100%';
            printRef.current.style.width = '100%';
            printRef.current.style.boxShadow = 'none';
            printRef.current.style.margin = '0';
            printRef.current.style.padding = '0';

            await html2pdf().set(opt).from(printRef.current).save().then(() => {
                if (printRef.current) printRef.current.style.cssText = originalStyle;
            });
        } catch (err) {
            console.error('Failed to save PDF', err);
            toast.error('Erro ao salvar PDF.');
        }
    };

    const [xlsLoading, setXlsLoading] = useState(false);

    const totals = items.reduce((acc, item) => {
        if (item.type === 'INCOME') {
            acc.total += item.total;
            if (item.paymentMethod === 'BANCO') {
                acc.bankIncome += item.total;
            } else {
                acc.cashIncome += item.total;
            }
        } else {
            acc.expense += item.expense;
        }
        return acc;
    }, { total: 0, expense: 0, cashIncome: 0, bankIncome: 0 });

    const balance = totals.total - totals.expense;

    const handleSaveExcel = async () => {
        setXlsLoading(true);
        try {
            const mesNome = new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' });
            await exportToExcel({
                filename: `Relatorio_Mensal_${selectedDate.month}_${selectedDate.year}`,
                companyName: company?.companyName,
                sheets: [{
                    sheetName: `Mensal ${mesNome}`,
                    columns: [
                        { header: 'Data', key: 'date', width: 14 },
                        { header: 'Descrição', key: 'description', width: 40 },
                        { header: 'Método', key: 'paymentMethod', width: 12 },
                        { header: 'Qtd', key: 'quantity', width: 8 },
                        { header: 'Val. Unit. (AOA)', key: 'unitPrice', width: 18 },
                        { header: 'Desconto (AOA)', key: 'discount', width: 16 },
                        { header: 'Total Renda (AOA)', key: 'total', width: 20 },
                        { header: 'Despesa (AOA)', key: 'expense', width: 18 },
                    ],
                    rows: items.map(r => ({ ...r, date: new Date(r.date).toLocaleDateString('pt-AO') })),
                    totals: { 
                        date: 'TOTAIS', 
                        description: '', 
                        paymentMethod: '',
                        quantity: '', 
                        unitPrice: '', 
                        discount: '', 
                        total: totals.total, 
                        expense: totals.expense 
                    }
                }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6', color: '#1f2937', padding: '20px', fontFamily: 'Arial, sans-serif' }}>

            {/* Controls */}
            <div className="no-print" style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link href="/relatorios">
                    <Button variant="outline" style={{ display: 'flex', gap: '5px' }}>
                        <ChevronLeft size={16} /> Voltar
                    </Button>
                </Link>

                <div style={{ flex: 1 }} />

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: 'white', padding: '5px 10px', borderRadius: '8px' }}>
                    <select value={selectedDate.month} onChange={e => setSelectedDate(prev => ({ ...prev, month: Number(e.target.value) }))} style={{ border: 'none', fontWeight: 'bold', outline: 'none' }}>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(2000, m - 1, 1).toLocaleString('pt-AO', { month: 'long' })}</option>
                        ))}
                    </select>
                    <select value={selectedDate.year} onChange={e => setSelectedDate(prev => ({ ...prev, year: Number(e.target.value) }))} style={{ border: 'none', fontWeight: 'bold', outline: 'none' }}>
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <Button onClick={handleSavePDF} variant="outline" style={{ display: 'flex', gap: '8px' }}>
                    <Download size={18} /> Salvar PDF
                </Button>
                <Button onClick={handleSaveExcel} disabled={xlsLoading} style={{ display: 'flex', gap: '8px', background: '#166534', color: 'white' }}>
                    <FileSpreadsheet size={18} /> {xlsLoading ? '...' : 'Excel'}
                </Button>
                <Button onClick={handlePrint} style={{ display: 'flex', gap: '8px', background: '#333', color: 'white' }}>
                    <Printer size={18} /> Imprimir
                </Button>
            </div>

            {/* A4 Landscape Canvas */}
            <div ref={printRef} style={{ maxWidth: '297mm', minHeight: '210mm', margin: '0 auto', background: 'white', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', position: 'relative', padding: '10mm' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#000', marginBottom: '4px' }}>
                            {company?.companyName || 'Minha Empresa'}
                        </h2>
                        <div style={{ color: '#000', fontSize: '12px', lineHeight: '1.4' }}>
                            <p style={{ margin: '1px 0' }}><strong>NIF:</strong> {company?.nif || '-'}</p>
                            <p style={{ margin: '1px 0' }}><strong>Endereço:</strong> {company?.address || '-'}</p>
                            <p style={{ margin: '1px 0' }}><strong>Tel:</strong> {company?.phone || '-'}</p>
                        </div>
                    </div>
                    {company?.logoUrl ? (
                        <img src={company.logoUrl} alt="Logo" style={{ maxHeight: '80px', objectFit: 'contain' }} />
                    ) : (
                        <div style={{ width: '100px', height: '100px', background: '#eee', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '12px' }}>
                            Sem Logo
                        </div>
                    )}
                </div>

                {/* Title Bar */}
                <div style={{ background: '#111827', padding: '12px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
                    <h1 style={{ margin: 0, color: 'white', fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                        RELATÓRIO MENSAL - {new Date(selectedDate.year, selectedDate.month - 1).toLocaleString('pt-AO', { month: 'long', year: 'numeric' }).toUpperCase()}
                    </h1>
                </div>

                {items.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: '#888', border: '1px solid #ccc' }}>
                        <p style={{ fontSize: '14px' }}>Não há movimentos registrados.</p>
                    </div>
                ) : (
                    <div style={{ width: '100%' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', marginBottom: '20px' }}>
                            <thead>
                                <tr style={{ background: '#111827', color: 'white' }}>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', width: '10%' }}>DATA</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'left', fontWeight: 'bold' }}>DESCRIÇÃO</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', width: '8%' }}>MÉTODO</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', width: '5%' }}>QTD</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '11%' }}>VAL. UNIT</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '8%' }}>DESC.</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '11%' }}>VAL. TOTAL</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '11%' }}>DESPESA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #000', background: 'white' }}>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', color: '#000', fontWeight: 'bold' }}>
                                            {new Date(item.date).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', color: '#000' }}>
                                            {item.description}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', color: '#000', fontSize: '10px', fontWeight: 'bold' }}>
                                            <span style={{ 
                                                padding: '2px 4px', 
                                                borderRadius: '4px', 
                                                background: item.paymentMethod === 'BANCO' ? '#dbeafe' : '#fef3c7',
                                                color: item.paymentMethod === 'BANCO' ? '#1e40af' : '#92400e'
                                            }}>
                                                {item.paymentMethod || '-'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', color: '#000' }}>
                                            {item.type === 'INCOME' ? item.quantity : '-'}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#000' }}>
                                            {item.type === 'INCOME' ? formatCurrency(item.unitPrice) : '-'}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#000' }}>
                                            {item.discount > 0 ? formatCurrency(item.discount) : '-'}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#16a34a', fontWeight: 'bold' }}>
                                            {item.total > 0 ? formatCurrency(item.total) : '-'}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#dc2626', fontWeight: 'bold' }}>
                                            {item.expense > 0 ? formatCurrency(item.expense) : '-'}
                                        </td>
                                    </tr>
                                ))}

                                <tr style={{ background: '#e5e7eb', borderTop: '3px solid #000', fontWeight: 'bold' }}>
                                    <td colSpan={6} style={{ padding: '12px', border: '1px solid #000', textAlign: 'center', fontSize: '13px', textTransform: 'uppercase' }}>TOTAL GERAL</td>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'right', color: '#16a34a', fontSize: '13px', fontWeight: '800' }}>{formatCurrency(totals.total)}</td>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'right', color: '#dc2626', fontSize: '13px', fontWeight: '800' }}>{formatCurrency(totals.expense)}</td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Footer Blocks - Segregated View */}
                        <div className="break-avoid" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '4px', pageBreakInside: 'avoid' }}>
                            
                            <div style={{ display: 'flex', gap: '4px' }}>
                                {/* Left Side: Revenue Breakdown */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '150px', background: '#059669', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>ENTRADA DINHEIRO (MÃO)</div>
                                        <div style={{ flex: 1, background: '#f0fdf4', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #dcfce7' }}>{formatCurrency(totals.cashIncome)}</div>
                                    </div>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '150px', background: '#2563eb', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>ENTRADA BANCO (TRANSF.)</div>
                                        <div style={{ flex: 1, background: '#eff6ff', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #dbeafe' }}>{formatCurrency(totals.bankIncome)}</div>
                                    </div>
                                    <div style={{ display: 'flex', borderTop: '2px solid #000' }}>
                                        <div style={{ width: '150px', background: '#111827', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>RECEITA TOTAL BRUTA</div>
                                        <div style={{ flex: 1, background: '#f9fafb', padding: '10px', textAlign: 'right', fontWeight: '800', border: '1px solid #e5e7eb' }}>{formatCurrency(totals.total)}</div>
                                    </div>
                                </div>

                                {/* Right Side: Expenses and Balance */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '150px', background: '#dc2626', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>TOTAL DESPESAS</div>
                                        <div style={{ flex: 1, background: '#fef2f2', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #fee2e2' }}>{formatCurrency(totals.expense)}</div>
                                    </div>
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: balance >= 0 ? '#10b981' : '#ef4444', color: 'white', padding: '10px', marginTop: '2px' }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '10px', textTransform: 'uppercase', opacity: 0.9 }}>Saldo Líquido Mensal</div>
                                            <div style={{ fontSize: '20px', fontWeight: '900' }}>{formatCurrency(balance)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ 
                                padding: '8px', 
                                background: '#f3f4f6', 
                                border: '1px dashed #ccc', 
                                fontSize: '10px', 
                                textAlign: 'center', 
                                color: '#666',
                                fontWeight: 'bold'
                            }}>
                                Este relatório contempla todas as vendas confirmadas (PAID, RECEIPT, COMPLETED) e todas as despesas registradas no período.
                            </div>
                        </div>

                    </div>
                )}
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; margin: 0 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    @page { size: A4 landscape; margin: 0; }
                    div[ref="printRef"] { max-width: none !important; width: 100% !important; margin: 0 !important; box-shadow: none !important; border: none !important; padding: 10mm !important; }
                    * { font-family: 'Inter', Helvetica, Arial, sans-serif !important; }
                    table { width: 100% !important; table-layout: fixed; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { page-break-inside: avoid; }
                    td, th { border-color: #000 !important; }
                    .break-avoid { page-break-inside: avoid; }
                }
            `}</style>
        </div>
    );
}
