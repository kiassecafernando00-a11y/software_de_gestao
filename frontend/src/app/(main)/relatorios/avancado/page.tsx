'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ChevronLeft, Filter, TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';
import Link from 'next/link';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend
} from 'recharts';

export default function RelatorioAvancadoPage() {
    const [loading, setLoading] = useState(false);

    // Filters
    const [filters, setFilters] = useState({
        startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        clientId: 'all',
        category: 'all'
    });

    // Data
    const [reportData, setReportData] = useState<any>(null);
    const [clients, setClients] = useState<any[]>([]);

    useEffect(() => {
        // Fetch Clients for filter
        fetch('/api/clients').then(res => res.json()).then(setClients).catch(console.error);
    }, []);

    useEffect(() => {
        fetchReport();
    }, [filters]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({
                startDate: filters.startDate,
                endDate: filters.endDate,
                clientId: filters.clientId,
                category: filters.category,
                period: 'monthly' // Default grouping for chart
            });
            const res = await fetch(`/api/reports/financial?${query}`);
            const data = await res.json();
            setReportData(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val || 0);
    };

    const summary = reportData?.summary || { totalIncome: 0, totalExpense: 0, netProfit: 0, margin: 0 };

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans text-gray-900">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Link href="/relatorios">
                    <Button variant="outline" className="flex gap-2">
                        <ChevronLeft size={16} /> Voltar
                    </Button>
                </Link>
                <h1 className="text-2xl font-bold text-gray-800">Análise Financeira Avançada</h1>
            </div>

            {/* Filters Bar */}
            <Card className="p-8 mb-10 bg-white border border-gray-100" style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
                <div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 items-end"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', // Responsive grid
                        gap: '2rem', // Forced gap
                        alignItems: 'end'
                    }}
                >
                    <div className="w-full">
                        <label className="block text-sm font-bold text-gray-700 mb-3" style={{ marginBottom: '0.75rem', display: 'block' }}>Data Início</label>
                        <Input
                            type="date"
                            value={filters.startDate}
                            onChange={e => setFilters({ ...filters, startDate: e.target.value })}
                            className="w-full bg-gray-50 border-gray-300 focus:ring-blue-500 focus:border-blue-500 py-3"
                            style={{ width: '100%', padding: '0.75rem' }}
                        />
                    </div>
                    <div className="w-full">
                        <label className="block text-sm font-bold text-gray-700 mb-3" style={{ marginBottom: '0.75rem', display: 'block' }}>Data Fim</label>
                        <Input
                            type="date"
                            value={filters.endDate}
                            onChange={e => setFilters({ ...filters, endDate: e.target.value })}
                            className="w-full bg-gray-50 border-gray-300 focus:ring-blue-500 focus:border-blue-500 py-3"
                            style={{ width: '100%', padding: '0.75rem' }}
                        />
                    </div>
                    <div className="w-full">
                        <label className="block text-sm font-bold text-gray-700 mb-3" style={{ marginBottom: '0.75rem', display: 'block' }}>Cliente</label>
                        <select
                            className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 bg-none"
                            style={{ width: '100%', padding: '0.75rem', backgroundColor: '#f9fafb' }}
                            value={filters.clientId}
                            onChange={e => setFilters({ ...filters, clientId: e.target.value })}
                        >
                            <option value="all">Todos os Clientes</option>
                            {clients.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="w-full">
                        <label className="block text-sm font-bold text-gray-700 mb-3" style={{ marginBottom: '0.75rem', display: 'block' }}>Categoria</label>
                        <select
                            className="w-full p-3 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                            style={{ width: '100%', padding: '0.75rem', backgroundColor: '#f9fafb' }}
                            value={filters.category}
                            onChange={e => setFilters({ ...filters, category: e.target.value })}
                        >
                            <option value="all">Todas as Categorias</option>
                            <option value="Sale">Vendas</option>
                            <option value="Service">Serviços</option>
                            <option value="Rent">Aluguer</option>
                            <option value="Expense">Despesas Gerais</option>
                        </select>
                    </div>
                    <div className="w-full">
                        <Button onClick={fetchReport} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 shadow-lg transition-all transform hover:scale-105 flex justify-center items-center" style={{ width: '100%', height: '48px' }}>
                            <Filter size={20} className="mr-2" /> Filtrar
                        </Button>
                    </div>
                </div>
            </Card>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card className="p-6 border-l-4 border-green-500 bg-white transition-all duration-300 hover:-translate-y-1" style={{ boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.2), 0 4px 6px -2px rgba(16, 185, 129, 0.1)' }}>
                    <div className="text-gray-500 text-sm font-bold flex items-center gap-2 mb-2 uppercase tracking-wide">
                        <TrendingUp size={18} className="text-green-500" /> Receita Total
                    </div>
                    <div className="text-3xl font-extrabold text-gray-900">{formatCurrency(summary.totalIncome)}</div>
                </Card>
                <Card className="p-6 border-l-4 border-red-500 bg-white transition-all duration-300 hover:-translate-y-1" style={{ boxShadow: '0 10px 15px -3px rgba(239, 68, 68, 0.2), 0 4px 6px -2px rgba(239, 68, 68, 0.1)' }}>
                    <div className="text-gray-500 text-sm font-bold flex items-center gap-2 mb-2 uppercase tracking-wide">
                        <TrendingDown size={18} className="text-red-500" /> Despesa Total
                    </div>
                    <div className="text-3xl font-extrabold text-gray-900">{formatCurrency(summary.totalExpense)}</div>
                </Card>
                <Card className="p-6 border-l-4 border-blue-500 bg-white transition-all duration-300 hover:-translate-y-1" style={{ boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.2), 0 4px 6px -2px rgba(59, 130, 246, 0.1)' }}>
                    <div className="text-gray-500 text-sm font-bold flex items-center gap-2 mb-2 uppercase tracking-wide">
                        <DollarSign size={18} className="text-blue-500" /> Lucro Líquido
                    </div>
                    <div className={`text-3xl font-extrabold ${summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(summary.netProfit)}
                    </div>
                </Card>
                <Card className="p-6 border-l-4 border-purple-500 bg-white transition-all duration-300 hover:-translate-y-1" style={{ boxShadow: '0 10px 15px -3px rgba(168, 85, 247, 0.2), 0 4px 6px -2px rgba(168, 85, 247, 0.1)' }}>
                    <div className="text-gray-500 text-sm font-bold flex items-center gap-2 mb-2 uppercase tracking-wide">
                        <PieChart size={18} className="text-purple-500" /> Margem
                    </div>
                    <div className="text-3xl font-extrabold text-gray-900">
                        {summary.margin.toFixed(2)}%
                    </div>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card className="p-6 h-[450px] bg-white border border-gray-100 rounded-xl" style={{ boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.05)' }}>
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
                        Fluxo de Caixa (Evolução)
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <LineChart data={reportData?.timeSeries || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis dataKey="date" style={{ fontSize: '12px', fill: '#6B7280' }} axisLine={false} tickLine={false} dy={10} />
                            <YAxis style={{ fontSize: '12px', fill: '#6B7280' }} axisLine={false} tickLine={false} dx={-10} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                formatter={(val: number | string | Array<number | string> | undefined) => formatCurrency(Number(val || 0))}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Line type="monotone" dataKey="income" name="Entradas" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="expense" name="Saídas" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                <Card className="p-6 h-[450px] bg-white border border-gray-100 rounded-xl" style={{ boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.05)' }}>
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <span className="w-2 h-8 bg-purple-500 rounded-full"></span>
                        Top Categorias
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={(reportData?.categories || []).slice(0, 10)} layout="vertical" margin={{ left: 20, right: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={100} style={{ fontSize: '12px', fontWeight: 'bold', fill: '#4B5563' }} axisLine={false} tickLine={false} />
                            <Tooltip
                                cursor={{ fill: '#F3F4F6' }}
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                formatter={(val: number | string | Array<number | string> | undefined) => formatCurrency(Number(val || 0))}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="income" name="Receita" fill="#10b981" stackId="a" radius={[0, 4, 4, 0]} barSize={20} />
                            <Bar dataKey="expense" name="Despesa" fill="#ef4444" stackId="a" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Detailed Table Placeholder (Optional, could be added if requested) */}
            <div className="text-center text-sm text-gray-500 mt-8">
                * Os dados apresentados são calculados com base nas transações confirmadas.
            </div>
        </div>
    );
}
