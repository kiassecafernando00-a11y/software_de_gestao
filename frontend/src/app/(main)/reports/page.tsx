'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { TrendingUp, TrendingDown, Wallet, PieChart as PieIcon, Calendar, Download, ShieldCheck } from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

// Colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
const COLOR_INCOME = '#10B981'; // emerald-500
const COLOR_EXPENSE = '#EF4444'; // red-500
const COLOR_PROFIT = '#3B82F6'; // blue-500

export default function ReportsPage() {
    // State
    const [period, setPeriod] = useState('monthly'); // daily, monthly, yearly
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Jan 1st of current year
        end: new Date().toISOString().split('T')[0]
    });

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Fetch Data
    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams({
            startDate: dateRange.start,
            endDate: dateRange.end,
            period
        });

        fetch(`/api/reports/financial?${params}`)
            .then(res => res.json())
            .then(data => {
                setData(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [period, dateRange]);

    const formatMoney = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    const formatPercentage = (val: number) =>
        `${val.toFixed(1)}%`;

    if (loading && !data) return <div className="p-8 text-center">Loading financial analysis...</div>;
    if (!data || data.error) return <div className="p-8 text-center text-red-500">Error loading data or access denied.</div>;

    const { summary, timeSeries, categories } = data;

    // Prepare data for Pie Chart (Expenses only)
    const expenseCategories = categories
        .filter((c: any) => c.expense > 0)
        .map((c: any) => ({ name: c.name, value: c.expense }));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '4rem' }}>

            {/* Header & Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
                        Financial Reports
                    </h1>
                    <p style={{ color: '#9ca3af', fontSize: '1.1rem' }}>Detailed performance analysis</p>
                </div>

                <div
                    className="filter-container"
                    style={{
                        display: 'flex',
                        gap: '1rem',
                        alignItems: 'center',
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '1rem 1.5rem',
                        borderRadius: '16px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                        transition: 'all 0.3s ease',
                    }}
                >
                    <Link href="/reports/annual">
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                color: '#10b981',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                paddingRight: '1rem',
                                borderRight: '1px solid rgba(255,255,255,0.2)'
                            }}
                            title="View Annual Report (Table)"
                        >
                            <Calendar size={20} />
                            <span>Annual Report (Table)</span>
                        </div>
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
                        <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                            <Calendar size={24} className="text-white" />
                        </div>
                    </div>

                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#fff',
                            fontWeight: '700',
                            fontSize: '1.1rem',
                            outline: 'none',
                            cursor: 'pointer',
                            textAlign: 'center'
                        }}
                    >
                        <option value="daily" style={{ background: '#111' }}>Daily</option>
                        <option value="weekly" style={{ background: '#111' }}>Weekly</option>
                        <option value="monthly" style={{ background: '#111' }}>Monthly</option>
                        <option value="yearly" style={{ background: '#111' }}>Annual</option>
                    </select>

                    <div style={{ width: '2px', height: '2em', background: 'rgba(255,255,255,0.2)', margin: '0 0.5rem' }} />

                    <input
                        type="date"
                        value={dateRange.start}
                        onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        style={{
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: '#fff',
                            fontSize: '1.1rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '6px',
                            fontWeight: '500'
                        }}
                    />
                    <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.1rem' }}>to</span>
                    <input
                        type="date"
                        value={dateRange.end}
                        onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        style={{
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: '#fff',
                            fontSize: '1.1rem',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '6px',
                            fontWeight: '500'
                        }}
                    />
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                <Card style={{ padding: '1.5rem', borderLeft: `4px solid ${COLOR_INCOME}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'hsl(var(--color-text-muted))' }}>
                        <TrendingUp size={18} color={COLOR_INCOME} /> Income
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatMoney(summary.totalIncome)}</div>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: `4px solid ${COLOR_EXPENSE}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'hsl(var(--color-text-muted))' }}>
                        <TrendingDown size={18} color={COLOR_EXPENSE} /> Expenses
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatMoney(summary.totalExpense)}</div>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: `4px solid ${summary.netProfit >= 0 ? COLOR_PROFIT : COLOR_EXPENSE}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'hsl(var(--color-text-muted))' }}>
                        <Wallet size={18} /> Net Profit
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: summary.netProfit >= 0 ? COLOR_PROFIT : COLOR_EXPENSE }}>
                        {formatMoney(summary.netProfit)}
                    </div>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: '4px solid #8884d8' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'hsl(var(--color-text-muted))' }}>
                        <PieIcon size={18} /> Margin
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatPercentage(summary.margin)}</div>
                </Card>
            </div>

            {/* Charts Row 1: Flow & Comparison */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem' }}>
                <Card style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '450px', background: 'linear-gradient(145deg, #1e293b, #0f172a)' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '1.25rem', color: '#fff' }}>Revenue Analysis ({period})</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={timeSeries} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#fff" vertical={false} />
                            <XAxis
                                dataKey="date"
                                style={{ fontSize: '12px', fill: '#94a3b8' }}
                                tick={{ fill: '#94a3b8' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                style={{ fontSize: '12px', fill: '#94a3b8' }}
                                tick={{ fill: '#94a3b8' }}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value / 1000}k`}
                            />
                            <Tooltip
                                formatter={(value: number | undefined) => formatMoney(value || 0)}
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                itemStyle={{ color: '#fff' }}
                                labelStyle={{ color: '#94a3b8', marginBottom: '0.5rem' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Line
                                type="monotone"
                                dataKey="income"
                                name="Income"
                                stroke="#3b82f6"
                                strokeWidth={4}
                                dot={{ r: 6, fill: '#1e293b', stroke: '#3b82f6', strokeWidth: 3 }}
                                activeDot={{ r: 8, fill: '#3b82f6' }}
                                animationDuration={1500}
                            />
                            <Line
                                type="monotone"
                                dataKey="expense"
                                name="Expenses"
                                stroke={COLOR_EXPENSE}
                                strokeWidth={4}
                                dot={{ r: 6, fill: '#1e293b', stroke: COLOR_EXPENSE, strokeWidth: 3 }}
                                activeDot={{ r: 8, fill: COLOR_EXPENSE }}
                                animationDuration={1500}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                <Card style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '450px' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>Income vs Expenses</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={timeSeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.2} stroke="#555" />
                            <XAxis dataKey="date" style={{ fontSize: '14px', fill: '#ccc' }} tick={{ fill: '#aaa' }} />
                            <YAxis style={{ fontSize: '14px', fill: '#ccc' }} tick={{ fill: '#aaa' }} />
                            <Tooltip
                                formatter={(value: number | undefined) => formatMoney(value || 0)}
                                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', fontSize: '14px' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '14px' }} />
                            <Bar dataKey="income" name="Income" fill={COLOR_INCOME} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="expense" name="Expense" fill={COLOR_EXPENSE} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Charts Row 2: Categories */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                <Card style={{ padding: '2rem', height: '450px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>Expenses by Category</h3>
                        <select
                            style={{
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                color: '#fff',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                outline: 'none',
                                fontSize: '0.8rem'
                            }}
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                        >
                            <option value="monthly" style={{ color: 'black' }}>This month</option>
                            <option value="yearly" style={{ color: 'black' }}>This year</option>
                        </select>
                    </div>

                    {expenseCategories.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: '1rem' }}>
                            {/* Left: Donut Chart */}
                            <div style={{ position: 'relative', width: '50%', height: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={expenseCategories}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            cornerRadius={10}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {expenseCategories.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value: number | undefined) => formatMoney(value || 0)}
                                            contentStyle={{
                                                backgroundColor: '#1e293b',
                                                borderColor: '#334155',
                                                borderRadius: '8px',
                                                color: '#fff',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>

                                {/* Centered Text */}
                                <div style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    textAlign: 'center',
                                    pointerEvents: 'none'
                                }}>
                                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff' }}>
                                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.totalExpense)}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Spent</div>
                                </div>
                            </div>

                            {/* Right: Custom Legend */}
                            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '1rem' }}>
                                {expenseCategories.map((entry: any, index: number) => {
                                    const percent = ((entry.value / summary.totalExpense) * 100).toFixed(1);
                                    return (
                                        <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }} />
                                                <span style={{ color: '#e2e8f0' }}>{entry.name}</span>
                                            </div>
                                            <span style={{ fontWeight: 'bold', color: '#fff' }}>{percent}%</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                            <PieIcon size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>No expenses recorded</p>
                        </div>
                    )}
                </Card>

                <Card style={{ padding: '2rem', height: '450px', overflowY: 'auto' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>Complete Breakdown</h3>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-left font-semibold">Category</TableHead>
                                <TableHead className="text-right font-semibold">Income</TableHead>
                                <TableHead className="text-right font-semibold">Expense</TableHead>
                                <TableHead className="text-right font-semibold">Result</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categories.map((cat: any, i: number) => (
                                <TableRow key={i}>
                                    <TableCell className="font-medium">{cat.name}</TableCell>
                                    <TableCell className="text-right text-emerald-500 font-medium">
                                        {cat.income > 0 ? formatMoney(cat.income) : '-'}
                                    </TableCell>
                                    <TableCell className="text-right text-red-500 font-medium">
                                        {cat.expense > 0 ? formatMoney(cat.expense) : '-'}
                                    </TableCell>
                                    <TableCell className={`text-right font-bold text-lg ${cat.income - cat.expense >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {formatMoney(cat.income - cat.expense)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </div>

            {/* AGT / Legal Exports Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200" style={{ marginTop: '2rem' }}>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">Exportação Legal (AGT)</h2>
                        <p className="text-sm text-slate-500">Documentos obrigatórios para a Autoridade Geral Tributária.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => {
                                const month = new Date().toISOString().slice(0, 7); // Current YYYY-MM
                                window.open(`/api/admin/reports/saft?month=${month}`, '_blank');
                            }}
                            className="flex items-center gap-2 border-slate-300 text-slate-700 hover:bg-slate-50"
                        >
                            <Download size={18} />
                            Baixar SAF-T (Mês Atual)
                        </Button>
                    </div>
                </div>

                <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm flex items-start gap-3">
                    <ShieldCheck size={20} className="mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="font-bold">Sistema Certificado</p>
                        <p>Este software gera faturas assinadas digitalmente (RSA-SHA1) e ficheiros SAF-T (AO) em conformidade com as regras de validação da AGT.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
