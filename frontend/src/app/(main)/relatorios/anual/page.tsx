'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, ChevronLeft, Download, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import type { SystemConfig } from '@prisma/client';

export default function RelatorioAnualPage() {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [data, setData] = useState<{ timeSeries: any[]; summary: any } | null>(null);
    const [company, setCompany] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(setCompany).catch(console.error);
    }, []);

    useEffect(() => {
        async function fetchAnnualData() {
            setLoading(true);
            try {
                const start = `${selectedYear}-01-01`;
                const end = `${selectedYear}-12-31`;
                const res = await fetch(`/api/reports/financial?startDate=${start}&endDate=${end}&period=monthly`);
                const json = await res.json();
                setData(json);
            } catch (error) {
                console.error("Error fetching annual report:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchAnnualData();
    }, [selectedYear]);

    // --- Data Processing ---
    const processedData = useMemo(() => {
        if (!data) return null;

        const months = [
            'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
            'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ];

        const monthlyRows = months.map((name, index) => {
            const monthStr = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;
            const found = data.timeSeries.find((t: any) => t.date === monthStr);
            const income = found ? found.income : 0;
            const expense = found ? found.expense : 0;
            const balance = income - expense;

            return {
                name,
                income,
                expense,
                balance,
                resultMessage: balance > 0 ? "Positivo" : balance < 0 ? "Negativo" : "-"
            };
        });

        const totalIncome = monthlyRows.reduce((acc, row) => acc + row.income, 0);
        const totalExpense = monthlyRows.reduce((acc, row) => acc + row.expense, 0);
        const totalBalance = totalIncome - totalExpense;

        // Segregated totals from API
        const periodCashIncome = data.summary.periodCashIncome || 0;
        const periodBankIncome = data.summary.periodBankIncome || 0;

        const quarters = [
            { name: 'Trim 1', months: [0, 1, 2] },
            { name: 'Trim 2', months: [3, 4, 5] },
            { name: 'Trim 3', months: [6, 7, 8] },
            { name: 'Trim 4', months: [9, 10, 11] },
        ];

        const quarterlyRows = quarters.map(q => {
            let qIncome = 0;
            let qExpense = 0;
            q.months.forEach(idx => {
                qIncome += monthlyRows[idx].income;
                qExpense += monthlyRows[idx].expense;
            });
            const qBalance = qIncome - qExpense;
            return {
                name: q.name,
                income: qIncome,
                expense: qExpense,
                balance: qBalance
            };
        });

        return { monthlyRows, quarterlyRows, totalIncome, totalExpense, totalBalance, periodCashIncome, periodBankIncome };
    }, [data, selectedYear]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const handlePrint = () => window.print();
    const [xlsLoading, setXlsLoading] = useState(false);

    const handleSavePDF = async () => {
        if (!printRef.current) return;
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const opt = {
                margin: 5,
                filename: `Relatorio_Anual_${selectedYear}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: { scale: 3, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const },
                pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' }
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

    const hasData = processedData && (processedData.totalIncome > 0 || processedData.totalExpense > 0);

    const handleSaveExcel = async () => {
        if (!processedData) return;
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `Relatorio_Anual_${selectedYear}`,
                companyName: company?.companyName,
                sheets: [{
                    sheetName: `Anual ${selectedYear}`,
                    columns: [
                        { header: 'Mês', key: 'name', width: 12 },
                        { header: 'Faturado (AOA)', key: 'income', width: 22 },
                        { header: 'Despesas (AOA)', key: 'expense', width: 22 },
                        { header: 'Lucro (AOA)', key: 'balance', width: 22 },
                        { header: 'Status', key: 'resultMessage', width: 14 },
                    ],
                    rows: processedData.monthlyRows,
                    totals: { name: 'TOTAL ANUAL', income: processedData.totalIncome, expense: processedData.totalExpense, balance: processedData.totalBalance, resultMessage: processedData.totalBalance >= 0 ? 'Positivo' : 'Negativo' }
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

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 'bold' }}>Ano:</span>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
                    >
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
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
            </div>

            {/* A4 Landscape Canvas */}
            <div ref={printRef} style={{ maxWidth: '297mm', minHeight: '210mm', margin: '0 auto', background: 'white', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden', padding: '10mm' }}>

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
                        RELATÓRIO FINANCEIRO ANUAL - {selectedYear}
                    </h1>
                </div>

                {!hasData && !loading && (
                    <div style={{ padding: '60px', textAlign: 'center', color: '#888', border: '1px solid #ccc' }}>
                        <p style={{ fontSize: '18px' }}>Não há dados financeiros registrados para o ano de {selectedYear}.</p>
                    </div>
                )}

                {hasData && (
                    <div style={{ width: '100%' }}>
                        {/* Monthly Table */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', marginBottom: '20px' }}>
                            <thead>
                                <tr style={{ background: '#111827', color: 'white' }}>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', width: '10%' }}>MÊS</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '22%' }}>FATURADO</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '22%' }}>DESPESAS</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold', width: '22%' }}>LUCRO</th>
                                    <th style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', width: '24%' }}>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processedData?.monthlyRows.map((row, i) => (
                                    <tr key={i} style={{ background: i % 2 === 0 ? '#f9fafb' : 'white' }}>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', color: '#000' }}>
                                            {row.name.toUpperCase()}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#16a34a', fontWeight: '500' }}>
                                            {formatCurrency(row.income)}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: '#ef4444', fontWeight: '500' }}>
                                            {formatCurrency(row.expense)}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right', color: row.balance >= 0 ? '#16a34a' : '#d00', fontWeight: 'bold' }}>
                                            {formatCurrency(row.balance)}
                                        </td>
                                        <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'center', fontSize: '10px' }}>
                                            <span style={{
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                background: row.balance >= 0 ? '#dcfce7' : '#fee2e2',
                                                color: row.balance >= 0 ? '#16a34a' : '#dc2626',
                                                fontWeight: 'bold',
                                                border: `1px solid ${row.balance >= 0 ? '#16a34a' : '#dc2626'}`
                                            }}>
                                                {row.resultMessage}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                <tr style={{ background: '#e5e7eb', borderTop: '3px solid #000', fontWeight: 'bold' }}>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'center', fontSize: '13px', textTransform: 'uppercase' }}>TOTAL GERAL</td>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'right', color: '#16a34a', fontSize: '13px', fontWeight: '800' }}>{formatCurrency(processedData!.totalIncome)}</td>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'right', color: '#dc2626', fontSize: '13px', fontWeight: '800' }}>{formatCurrency(processedData!.totalExpense)}</td>
                                    <td style={{ padding: '12px', border: '1px solid #000', textAlign: 'right', color: processedData!.totalBalance >= 0 ? '#16a34a' : '#d00', fontSize: '13px', fontWeight: '800' }}>{formatCurrency(processedData!.totalBalance)}</td>
                                    <td style={{ padding: '12px', border: '1px solid #000' }}></td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Footer Blocks - Segregated View */}
                        <div className="break-avoid" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '4px', pageBreakInside: 'avoid' }}>
                            
                            <div style={{ display: 'flex', gap: '4px' }}>
                                {/* Left Side: Revenue Breakdown */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '180px', background: '#059669', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>RECEITA EM DINHEIRO (ANO)</div>
                                        <div style={{ flex: 1, background: '#f0fdf4', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #dcfce7' }}>{formatCurrency(processedData?.periodCashIncome || 0)}</div>
                                    </div>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '180px', background: '#2563eb', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>RECEITA BANCO (ANO)</div>
                                        <div style={{ flex: 1, background: '#eff6ff', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #dbeafe' }}>{formatCurrency(processedData?.periodBankIncome || 0)}</div>
                                    </div>
                                    <div style={{ display: 'flex', borderTop: '2px solid #000' }}>
                                        <div style={{ width: '180px', background: '#111827', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>FATURAMENTO TOTAL ANUAL</div>
                                        <div style={{ flex: 1, background: '#f9fafb', padding: '10px', textAlign: 'right', fontWeight: '800', border: '1px solid #e5e7eb' }}>{formatCurrency(processedData!.totalIncome)}</div>
                                    </div>
                                </div>

                                {/* Right Side: Expenses and Balance */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                    <div style={{ display: 'flex' }}>
                                        <div style={{ width: '180px', background: '#dc2626', color: 'white', padding: '10px', fontSize: '11px', fontWeight: 'bold' }}>TOTAL DESPESAS (ANO)</div>
                                        <div style={{ flex: 1, background: '#fef2f2', padding: '10px', textAlign: 'right', fontWeight: 'bold', border: '1px solid #fee2e2' }}>{formatCurrency(processedData!.totalExpense)}</div>
                                    </div>
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: processedData!.totalBalance >= 0 ? '#10b981' : '#ef4444', color: 'white', padding: '10px', marginTop: '2px' }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '10px', textTransform: 'uppercase', opacity: 0.9 }}>Saldo Líquido Anual ({selectedYear})</div>
                                            <div style={{ fontSize: '24px', fontWeight: '900' }}>{formatCurrency(processedData!.totalBalance)}</div>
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
                                Este relatório consolida todas as transações de venda e despesas confirmadas no banco de dados para o ano de {selectedYear}.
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
