
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import {
    TrendingUp, TrendingDown, Wallet, PieChart as PieIcon,
    Calendar, FileText, ShoppingBag, Users, BadgeDollarSign,
    BarChart as BarChartIcon, ArrowRight, Percent, CalendarDays,
    ArrowUpRight, ArrowDownRight, BookOpen, Scale, Banknote
} from 'lucide-react';
import {
    BarChart, Bar, Legend, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area
} from 'recharts';

// Colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// Financeiro Page Style Card (Compact Version)
const FinanceCard = ({ title, value, icon: Icon, gradient, percentage }: any) => (
    <Card style={{ padding: '1rem', background: gradient, border: 'none', color: 'white', position: 'relative', overflow: 'hidden', height: '100%' }}>
        {/* Rotated Background Icon (Smaller and more subtle) */}
        <div style={{ position: 'absolute', right: '-5px', top: '-5px', opacity: 0.1, transform: 'rotate(15deg)' }}>
            <Icon size={60} />
        </div>

        {/* Content */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.25rem', position: 'relative', zIndex: 10 }}>
            <div style={{ padding: '0.35rem', background: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                <Icon size={18} />
            </div>
            <span style={{ fontWeight: 600, opacity: 0.95, fontSize: '0.85rem' }}>{title}</span>
        </div>

        <div style={{ fontSize: '1.5rem', fontWeight: '800', position: 'relative', zIndex: 10 }}>
            {value}
        </div>

        {percentage && (
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/20 mt-1 text-[10px] font-medium text-white relative z-10">
                {percentage.startsWith('+') ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                {percentage}
            </div>
        )}
    </Card>
);

export default function RelatoriosPage() {
    // State
    const [activeTab, setActiveTab] = useState('overview'); // overview, accounting, fiscal
    const [period, setPeriod] = useState('monthly');
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Jan 1st
        end: new Date().toISOString().split('T')[0]
    });

    const [data, setData] = useState<any>(null);
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter Presets Definition
    const DATE_PRESETS = [
        { id: 'today', label: 'Hoje' },
        { id: 'yesterday', label: 'Ontem' },
        { id: 'this_week', label: 'Esta Semana' },
        { id: 'monthly', label: 'Este Mês' },
        { id: 'last_month', label: 'Mês Passado' },
        { id: 'this_quarter', label: 'Este Trimestre' },
        { id: 'yearly', label: 'Este Ano' },
        { id: 'custom', label: 'Personalizado' },
    ];

    // Fetch Data
    useEffect(() => {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams({
            startDate: dateRange.start,
            endDate: dateRange.end,
            period
        });

        Promise.all([
            fetch(`/api/reports/financial?${params}`),
            fetch(`/api/reports/analytics?${params}`)
        ]).then(async ([finRes, anRes]) => {
            if (!finRes.ok) throw new Error((await finRes.json()).error || 'Falha ao carregar financeiro');
            if (!anRes.ok) throw new Error((await anRes.json()).error || 'Falha ao carregar analíticos');

            const financialData = await finRes.json();
            const analyticsData = await anRes.json();

            setData(financialData);
            setAnalytics(analyticsData);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setError(err.message);
            setLoading(false);
        });
    }, [period, dateRange]);

    // Smart Filter: Auto-update dates when Period changes
    useEffect(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        let start = new Date();
        let end = new Date();

        switch (period) {
            case 'today':
                start = new Date(now.setHours(0, 0, 0, 0));
                end = new Date(now.setHours(23, 59, 59, 999));
                break;
            case 'yesterday':
                start = new Date(now.setDate(now.getDate() - 1));
                start.setHours(0, 0, 0, 0);
                end = new Date(start);
                end.setHours(23, 59, 59, 999);
                break;
            case 'this_week':
                const firstDay = now.getDate() - now.getDay();
                start = new Date(now.setDate(firstDay));
                start.setHours(0, 0, 0, 0);
                end = new Date(now.setDate(firstDay + 6));
                end.setHours(23, 59, 59, 999);
                break;
            case 'monthly':
                start = new Date(year, month, 1);
                end = new Date(year, month + 1, 0, 23, 59, 59, 999);
                break;
            case 'last_month':
                start = new Date(year, month - 1, 1);
                end = new Date(year, month, 0, 23, 59, 59, 999);
                break;
            case 'this_quarter':
                const quarter = Math.floor(month / 3);
                start = new Date(year, quarter * 3, 1);
                end = new Date(year, (quarter + 1) * 3, 0, 23, 59, 59, 999);
                break;
            case 'yearly':
                start = new Date(year, 0, 1);
                end = new Date(year, 11, 31, 23, 59, 59, 999);
                break;
            case 'custom':
                return; // Don't auto-update if custom
        }

        setDateRange({
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0]
        });
    }, [period]);

    const formatMoney = (val: number) => {
        const safeVal = isNaN(val) || val === null || val === undefined ? 0 : val;
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(safeVal);
    };

    const formatPercentage = (val: number) => {
        const safeVal = isNaN(val) || val === null || val === undefined ? 0 : val;
        return `${safeVal.toFixed(1)}%`;
    };

    if (loading) return (
        <div style={{ paddingBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header Skeleton */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ height: '3rem', width: '300px', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }} className="animate-pulse" />
                <div style={{ height: '3rem', width: '400px', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem' }} className="animate-pulse" />
            </div>
            {/* Cards Skeleton */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                {[...Array(6)].map((_, i) => (
                    <div key={i} style={{ height: '140px', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem' }} className="animate-pulse" />
                ))}
            </div>
            {/* Charts Skeleton */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                <div style={{ height: '400px', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem' }} className="animate-pulse" />
                <div style={{ height: '400px', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem' }} className="animate-pulse" />
            </div>
        </div>
    );

    if (error) return (
        <div className="p-8 text-center text-red-400 bg-red-900/10 rounded-xl border border-red-900/20">
            <h3 className="text-xl font-bold mb-2">Erro ao carregar relatório</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-200 transition-colors">
                Tentar Novamente
            </button>
        </div>
    );

    const safeData = data || { summary: { totalIncome: 0, totalExpense: 0, netProfit: 0, margin: 0, cashIncome: 0, bankIncome: 0, cashExpense: 0, bankExpense: 0 }, timeSeries: [], categories: [] };
    const safeAnalytics = analytics || { summary: { grossProfit: 0, totalTax: 0, totalRevenue: 0 }, topProducts: [], topServices: [], topClients: [], topUsers: [] };

    const { summary: finSummary, timeSeries, categories } = safeData;
    const { summary: anSummary, topProducts, topServices, topClients, topUsers } = safeAnalytics;

    const expenseCategories = (categories || [])
        .filter((c: any) => c.expense > 0)
        .map((c: any) => ({ name: c.name, value: c.expense }));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '4rem' }}>

            {/* Header - Glassmorphism Style */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
                        Relatórios & Contabilidade
                    </h1>
                    <p style={{ color: '#9ca3af', fontSize: '1.1rem' }}>Centro Avançado de Gestão</p>
                </div>

                {/* TAB SWITCHER */}
                <div style={{ display: 'flex', gap: '0.5rem', background: '#1e293b', padding: '0.5rem', borderRadius: '0.75rem' }}>
                    {[
                        { id: 'overview', label: 'Visão Geral', icon: BarChartIcon },
                        { id: 'accounting', label: 'Contabilidade', icon: BookOpen },
                        { id: 'fiscal', label: 'Fiscal (AGT)', icon: Scale },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '0.5rem',
                                background: activeTab === tab.id ? '#3b82f6' : 'transparent',
                                color: activeTab === tab.id ? 'white' : '#94a3b8',
                                fontWeight: '600', fontSize: '0.9rem', transition: 'all 0.2s', border: 'none', cursor: 'pointer'
                            }}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Filter Container */}
                <div
                    className="filter-container"
                    style={{
                        display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255, 255, 255, 0.05)',
                        padding: '1rem 1.5rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)', transition: 'all 0.3s ease', flexWrap: 'wrap'
                    }}
                >
                    <Link href="/relatorios/mensal" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6', fontWeight: 'bold', fontSize: '0.9rem', padding: '0.5rem 1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', transition: 'all 0.2s ease', cursor: 'pointer' }}>
                            <CalendarDays size={16} /> Relatório Mensal
                        </div>
                    </Link>

                    <Link href="/relatorios/anual" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem', padding: '0.5rem 1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', transition: 'all 0.2s ease', cursor: 'pointer' }}>
                            <Calendar size={16} /> Relatório Anual
                        </div>
                    </Link>

                    <div style={{ width: '1px', height: '24px', background: 'rgba(255, 255, 255, 0.1)' }} />

                    {/* Presets Chips */}
                    <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', padding: '2px', scrollbarWidth: 'none' }}>
                        {DATE_PRESETS.map(preset => (
                            <button
                                key={preset.id}
                                onClick={() => setPeriod(preset.id)}
                                style={{
                                    padding: '0.4rem 0.8rem',
                                    borderRadius: '8px',
                                    fontSize: '0.75rem',
                                    fontWeight: '800',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                    background: period === preset.id ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                                    color: period === preset.id ? '#60a5fa' : '#94a3b8',
                                    border: '1px solid',
                                    borderColor: period === preset.id ? 'rgba(59, 130, 246, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                                    whiteSpace: 'nowrap',
                                    letterSpacing: '0.3px'
                                }}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>

                    <div style={{ width: '1px', height: '24px', background: 'rgba(255, 255, 255, 0.1)' }} />

                    {/* Date Pickers (Auto-updated but editable) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#64748b', fontSize: '0.8rem', fontWeight: '800' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.4)', padding: '0.3rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => {
                                    setDateRange({ ...dateRange, start: e.target.value });
                                    setPeriod('custom');
                                }}
                                style={{ background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: '0.75rem', fontWeight: '700', outline: 'none' }}
                            />
                        </div>
                        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.5 }}>Até</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.4)', padding: '0.3rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => {
                                    setDateRange({ ...dateRange, end: e.target.value });
                                    setPeriod('custom');
                                }}
                                style={{ background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: '0.75rem', fontWeight: '700', outline: 'none' }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {activeTab === 'overview' && (
                <>
                    {/* FINANCEIRO PAGE GRID STYLE - FORCED GRID (Inline Styles) */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                        {/* 1. Receita Total (Teal - Matches Financeiro Page) */}
                        <FinanceCard title="Receitas Totais" value={formatMoney(finSummary.totalIncome)} icon={TrendingUp} gradient="linear-gradient(135deg, #14b8a6 0%, #2dd4bf 100%)" percentage="+24% mês anterior" />

                        {/* 2. CASH IN HAND (New Card) */}
                        <FinanceCard
                            title="Dinheiro em Mão (Caixa)"
                            value={formatMoney(finSummary.cashIncome - finSummary.cashExpense)}
                            icon={Banknote}
                            gradient="linear-gradient(135deg, #22c55e 0%, #4ade80 100%)"
                            percentage="Real"
                        />

                        {/* 3. Rec. Banco (TPA/Transf) */}
                        <FinanceCard title="Rec. Banco (TPA/Transf)" value={formatMoney(finSummary.bankIncome)} icon={Wallet} gradient="linear-gradient(135deg, #6366f1 0%, #818cf8 100%)" />

                        {/* 4. Despesas Totais (Pink/Red - Matches Financeiro Page) */}
                        <FinanceCard title="Despesas Totais" value={formatMoney(finSummary.totalExpense)} icon={TrendingDown} gradient="linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)" percentage="-5% mês anterior" />

                        {/* 5. Saldo Atual (Blue - Matches Financeiro Page) */}
                        <FinanceCard title="Saldo Atual" value={formatMoney(finSummary.netProfit)} icon={Wallet} gradient="linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)" percentage="+12% mês anterior" />

                        {/* 6. Lucro Bruto (Amber) */}
                        <FinanceCard title="Lucro Bruto (Op.)" value={formatMoney(anSummary.grossProfit)} icon={BadgeDollarSign} gradient="linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)" />
                        {/* 6. Impostos (Orange) */}
                        <FinanceCard title="Impostos (Est.)" value={formatMoney(anSummary.totalTax)} icon={FileText} gradient="linear-gradient(135deg, #ea580c 0%, #fdba74 100%)" />
                        {/* 7. Rentabilidade (Green) */}
                        <FinanceCard title="Margem de Lucro" value={formatPercentage(finSummary.margin)} icon={Percent} gradient="linear-gradient(135deg, #059669 0%, #10b981 100%)" />
                    </div>

                    {/* 2. CHARTS SECTION - FORCED COLUMNS */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                        <Card style={{ padding: '1.5rem', background: '#13141f', border: '1px solid #20222e' }}>
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><BarChartIcon size={20} className="text-blue-500" /> Fluxo de Receita e Despesa</h3>
                            <div style={{ height: '350px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={timeSeries}>
                                        <defs>
                                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} /><stop offset="95%" stopColor="#14b8a6" stopOpacity={0} /></linearGradient>
                                            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} /><stop offset="95%" stopColor="#f43f5e" stopOpacity={0} /></linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                        <XAxis dataKey="date" stroke="#666" fontSize={12} tickFormatter={(val) => val.split('T')[0].slice(5)} />
                                        <YAxis stroke="#666" fontSize={12} tickFormatter={(val) => `${val / 1000}k`} />
                                        <Tooltip contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #333', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                                        <Legend />
                                        <Area type="monotone" dataKey="income" name="Receita" stroke="#14b8a6" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                                        <Area type="monotone" dataKey="expense" name="Despesa" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        <Card className="p-6" style={{ background: '#13141f', border: '1px solid #20222e' }}>
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><PieIcon size={20} className="text-purple-500" /> Despesas por Categoria</h3>
                            <div style={{ height: '350px', width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                            {expenseCategories.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#1e1e2e', border: 'none', borderRadius: '8px' }} />
                                        <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </div>

                    {/* 3. DETAILS SECTION */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '3rem' }}>
                        {/* Top Products */}
                        <Card className="p-0 overflow-hidden" style={{ background: '#13141f', border: '1px solid #20222e' }}>
                            <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-emerald-500/5">
                                <h3 className="font-bold text-white flex items-center gap-2"><ShoppingBag size={18} className="text-emerald-400" /> Produtos Mais Vendidos</h3>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-gray-800 hover:bg-transparent">
                                        <TableHead className="text-gray-400">Produto</TableHead>
                                        <TableHead className="text-right text-gray-400">Qtd</TableHead>
                                        <TableHead className="text-right text-gray-400">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topProducts.slice(0, 5).map((prod: any, idx: number) => (
                                        <TableRow key={idx} className="border-gray-800 hover:bg-white/5">
                                            <TableCell className="font-medium text-white">{prod.name}</TableCell>
                                            <TableCell className="text-right text-gray-300">{prod.quantity}</TableCell>
                                            <TableCell className="text-right text-emerald-400 font-bold">{formatMoney(prod.revenue)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>

                        {/* Top Clients */}
                        <Card className="p-0 overflow-hidden" style={{ background: '#13141f', border: '1px solid #20222e' }}>
                            <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-blue-500/5">
                                <h3 className="font-bold text-white flex items-center gap-2"><Users size={18} className="text-blue-400" /> Melhores Clientes</h3>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-gray-800 hover:bg-transparent">
                                        <TableHead className="text-gray-400">Cliente</TableHead>
                                        <TableHead className="text-right text-gray-400">Compras</TableHead>
                                        <TableHead className="text-right text-gray-400">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topClients.slice(0, 5).map((c: any, idx: number) => (
                                        <TableRow key={idx} className="border-gray-800 hover:bg-white/5">
                                            <TableCell className="font-medium text-white">{c.name}</TableCell>
                                            <TableCell className="text-right text-gray-300">{c.count}</TableCell>
                                            <TableCell className="text-right text-blue-400 font-bold">{formatMoney(c.total)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </div>
                </>
            )}

            {activeTab === 'accounting' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    <Card style={{ padding: '2rem', background: '#1e293b', borderTop: '4px solid #3b82f6' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Balanço Patrimonial</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Visualização de Ativos, Passivos e Património Líquido.</p>
                        <Link href="/relatorios/contabilidade/balanco">
                            <button style={{ width: '100%', padding: '0.75rem', background: '#3b82f6', color: 'white', borderRadius: '0.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                                Visualizar Balanço
                            </button>
                        </Link>
                    </Card>
                    <Card style={{ padding: '2rem', background: '#1e293b', borderTop: '4px solid #10b981' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Demonstração de Resultados (DRE)</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Detalhamento de Receitas, Custos e Despesas.</p>
                        <Link href="/relatorios/contabilidade/dre">
                            <button style={{ width: '100%', padding: '0.75rem', background: '#10b981', color: 'white', borderRadius: '0.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                                Visualizar DRE
                            </button>
                        </Link>
                    </Card>
                    <Card style={{ padding: '2rem', background: '#1e293b', borderTop: '4px solid #f59e0b' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Diário Geral</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Todos os lançamentos de débito e crédito do sistema.</p>
                        <Link href="/relatorios/contabilidade/diario">
                            <button style={{ width: '100%', padding: '0.75rem', background: '#f59e0b', color: 'white', borderRadius: '0.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                                Visualizar Diário
                            </button>
                        </Link>
                    </Card>
                </div>
            )}

            {activeTab === 'fiscal' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    <Card style={{ padding: '2rem', background: '#1e293b', borderTop: '4px solid #8b5cf6' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Mapa de Impostos (IVA)</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Resumo mensal de IVA Liquidado e Suportado.</p>
                        <Link href="/relatorios/fiscal/mapa-impostos">
                            <button style={{ width: '100%', padding: '0.75rem', background: '#8b5cf6', color: 'white', borderRadius: '0.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                                Visualizar Mapa de IVA
                            </button>
                        </Link>
                    </Card>
                    <Card style={{ padding: '2rem', background: '#1e293b', borderTop: '4px solid #ef4444' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Livro de Vendas</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Listagem sequencial de faturação para a AGT.</p>
                        <Link href="/relatorios/fiscal/livro-vendas">
                            <button style={{ width: '100%', padding: '0.75rem', background: '#ef4444', color: 'white', borderRadius: '0.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                                Visualizar Livro de Vendas
                            </button>
                        </Link>
                    </Card>
                </div>
            )}

        </div>
    );
}
