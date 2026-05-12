'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Printer, ChevronLeft, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function AnnualReportPage() {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [data, setData] = useState<{ timeSeries: any[]; summary: any } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAnnualData() {
            setLoading(true);
            try {
                // Fetch full year data grouped by month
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

    // --- Data Processing for "Exact Match" Layout ---
    const processedData = useMemo(() => {
        if (!data) return null;

        const months = [
            'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ];

        // 1. Initialize 12 months structure
        const monthlyRows = months.map((name, index) => {
            // Find data for this month (API returns YYYY-MM)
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
                resultMessage: balance > 0 ? "Success! Monthly balance is positive." : balance < 0 ? "Warning! Monthly balance is negative." : "-"
            };
        });

        // 2. Calculate Totals
        const totalIncome = monthlyRows.reduce((acc, row) => acc + row.income, 0);
        const totalExpense = monthlyRows.reduce((acc, row) => acc + row.expense, 0);
        const totalBalance = totalIncome - totalExpense;

        // 3. Quarterly Aggregation
        const quarters = [
            { name: 'Q1', months: [0, 1, 2] },
            { name: 'Q2', months: [3, 4, 5] },
            { name: 'Q3', months: [6, 7, 8] },
            { name: 'Q4', months: [9, 10, 11] },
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
                balance: qBalance,
                resultMessage: qBalance > 0 ? "Success! Quarterly balance is positive." : qBalance < 0 ? "Warning! Quarterly balance is negative." : "-"
            };
        });

        return { monthlyRows, quarterlyRows, totalIncome, totalExpense, totalBalance };
    }, [data, selectedYear]);

    const formatCurrency = (val: number) => {
        // Using a format similar to the image "R$ 1.000" but with Kz
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6', color: '#1f2937', padding: '20px', fontFamily: 'Arial, sans-serif' }}>

            {/* Navigation / No Print */}
            <div className="no-print" style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Link href="/reports">
                    <Button variant="outline" style={{ display: 'flex', gap: '5px' }}>
                        <ChevronLeft size={16} /> Back
                    </Button>
                </Link>
            </div>

            {/* MAIN REPORT CONTAINER */}
            <div style={{ maxWidth: '1000px', margin: '0 auto', background: 'white', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>

                {/* HEADER */}
                <div style={{ background: '#717171', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1 style={{ margin: 0, color: 'white', fontSize: '24px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Annual Financial Report
                    </h1>
                    <Button onClick={handlePrint} className="no-print" style={{ background: '#f3f4f6', color: '#333', fontWeight: 'bold' }}>
                        <Printer size={18} style={{ marginRight: '8px' }} /> Print
                    </Button>
                </div>

                {/* YEAR SELECTOR */}
                <div style={{ background: '#e5e7eb', padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', borderBottom: '1px solid #d1d5db' }}>
                    <span style={{ fontWeight: 'bold', color: '#374151' }}>Select Year {'>'}{'>'}{'>'}</span>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        style={{ padding: '5px 15px', borderRadius: '4px', border: '1px solid #9ca3af', fontWeight: 'bold' }}
                    >
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                {/* MONTHLY TABLE */}
                <div style={{ padding: '20px', overflowX: 'auto' }}>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-center">Month</TableHead>
                                <TableHead className="text-center">Income</TableHead>
                                <TableHead className="text-center">Expense</TableHead>
                                <TableHead className="text-center">Final Balance</TableHead>
                                <TableHead className="text-center w-[35%]">MONTHLY RESULT</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading data...</TableCell></TableRow>
                            ) : processedData?.monthlyRows.map((row) => (
                                <TableRow key={row.name}>
                                    <TableCell className="text-center font-bold text-slate-600">{row.name}</TableCell>
                                    <TableCell className="text-right text-slate-500">{formatCurrency(row.income)}</TableCell>
                                    <TableCell className="text-right text-slate-500">{formatCurrency(row.expense)}</TableCell>
                                    <TableCell className="text-right font-bold text-slate-700">{formatCurrency(row.balance)}</TableCell>
                                    <TableCell className="text-center p-2">
                                        <div style={{
                                            padding: '8px',
                                            borderRadius: '6px',
                                            color: row.balance >= 0 ? 'white' : 'white',
                                            background: row.balance > 0 ? '#10b981' : row.balance < 0 ? '#ef4444' : 'transparent',
                                            fontSize: '13px',
                                            fontWeight: 'bold'
                                        }}>
                                            {row.resultMessage}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {/* TOTALS ROW */}
                            {!loading && processedData && (
                                <TableRow className="bg-slate-100 font-bold border-t-2 border-slate-300">
                                    <TableCell className="text-center font-bold text-slate-800">Total</TableCell>
                                    <TableCell className="text-right font-bold text-slate-800">{formatCurrency(processedData.totalIncome)}</TableCell>
                                    <TableCell className="text-right font-bold text-slate-800">{formatCurrency(processedData.totalExpense)}</TableCell>
                                    <TableCell className="text-right font-bold text-slate-800">{formatCurrency(processedData.totalBalance)}</TableCell>
                                    <TableCell className="text-center p-2">
                                        <div style={{
                                            padding: '8px',
                                            borderRadius: '6px',
                                            background: processedData.totalBalance >= 0 ? '#10b981' : '#ef4444',
                                            color: 'white',
                                            fontWeight: 'bold'
                                        }}>
                                            {processedData.totalBalance >= 0 ? "Success! Annual balance is positive." : "Warning! Annual balance is negative."}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* QUARTERLY TABLE */}
                    <div style={{ marginTop: '30px' }}>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-center">Quarter</TableHead>
                                    <TableHead className="text-center">Income</TableHead>
                                    <TableHead className="text-center">Expense</TableHead>
                                    <TableHead className="text-center">Balance</TableHead>
                                    <TableHead className="text-center w-[35%]">QUARTERLY RESULT</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {!loading && processedData?.quarterlyRows.map((row) => (
                                    <TableRow key={row.name}>
                                        <TableCell className="text-center font-bold text-slate-600">{row.name}</TableCell>
                                        <TableCell className="text-right text-slate-500">{formatCurrency(row.income)}</TableCell>
                                        <TableCell className="text-right text-slate-500">{formatCurrency(row.expense)}</TableCell>
                                        <TableCell className="text-right font-bold text-slate-700">{formatCurrency(row.balance)}</TableCell>
                                        <TableCell className="text-center p-2">
                                            <div style={{
                                                padding: '8px',
                                                borderRadius: '6px',
                                                color: row.balance >= 0 ? 'white' : 'white',
                                                background: row.balance > 0 ? '#10b981' : row.balance < 0 ? '#ef4444' : 'transparent',
                                                fontSize: '13px',
                                                fontWeight: 'bold'
                                            }}>
                                                {row.resultMessage}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* FOOTER SUMMARY */}
                    {!loading && processedData && (
                        <div style={{ marginTop: '20px', display: 'flex', border: '1px solid #10b981' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ background: '#10b981', color: 'white', padding: '10px 15px', fontWeight: 'bold', borderBottom: '1px solid white' }}>
                                    Total Annual Income
                                </div>
                                <div style={{ background: '#f87171', color: 'white', padding: '10px 15px', fontWeight: 'bold' }}>
                                    Total Annual Expenses
                                </div>
                            </div>
                            <div style={{ flex: 1, background: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ flex: 1, padding: '10px 15px', borderBottom: '1px solid #d1d5db', textAlign: 'right', fontWeight: 'bold' }}>
                                    {formatCurrency(processedData.totalIncome)}
                                </div>
                                <div style={{ flex: 1, padding: '10px 15px', textAlign: 'right', fontWeight: 'bold' }}>
                                    {formatCurrency(processedData.totalExpense)}
                                </div>
                            </div>
                            <div style={{ flex: 1, background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' }}>
                                {formatCurrency(processedData.totalBalance)}
                            </div>
                            <div style={{ flex: 2, background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', borderLeft: '1px solid white' }}>
                                {processedData.totalBalance >= 0 ? "Success! Annual balance is positive." : "Warning! Annual balance is negative."}
                            </div>
                        </div>
                    )}

                </div>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
            `}</style>
        </div>
    );
}
