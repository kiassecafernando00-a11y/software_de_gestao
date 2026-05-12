'use client';

import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/Card';

interface FinanceChartsProps {
    transactions: any[];
}

const COLORS_INCOME = ['#4FD1C5', '#38B2AC', '#2C7A7B', '#285E61', '#234E52'];
const COLORS_EXPENSE = ['#F56565', '#E53E3E', '#C53030', '#9B2C2C', '#742A2A'];

export function FinanceCharts({ transactions }: FinanceChartsProps) {
    const dataMap = new Map();

    // Sort ascending for chart
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach(t => {
        const date = new Date(t.date).toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit' });
        if (!dataMap.has(date)) {
            dataMap.set(date, { date, income: 0, expense: 0 });
        }
        const entry = dataMap.get(date);
        if (t.type === 'INCOME') entry.income += t.amount;
        if (t.type === 'EXPENSE') entry.expense += t.amount;
    });

    const data = Array.from(dataMap.values()).slice(-7); // Last 7 data points

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <Card style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Fluxo de Caixa (Últimos dias)</h3>
                <div style={{ flex: 1, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4FD1C5" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#4FD1C5" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#F56565" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#F56565" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1D1D41', borderColor: '#2D2D50', color: 'white' }}
                                itemStyle={{ color: 'white' }}
                            />
                            <Area type="monotone" dataKey="income" name="Receitas" stroke="#4FD1C5" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                            <Area type="monotone" dataKey="expense" name="Despesas" stroke="#F56565" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '400px' }}>
                <Card style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: 'none' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'white' }}>Receitas por Categoria</h3>
                    <div style={{ flex: 1, minHeight: '0' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={processCategoryData(transactions, 'INCOME')}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={60}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {processCategoryData(transactions, 'INCOME').map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_INCOME[index % COLORS_INCOME.length]} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: any) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value)} contentStyle={{ backgroundColor: '#1D1D41', borderColor: '#2D2D50', color: 'white' }} />
                                <Legend verticalAlign="middle" align="right" layout="vertical" iconSize={8} wrapperStyle={{ fontSize: '10px', color: '#8C8C9E' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: 'none' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'white' }}>Despesas por Categoria</h3>
                    <div style={{ flex: 1, minHeight: '0' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={processCategoryData(transactions, 'EXPENSE')}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={60}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {processCategoryData(transactions, 'EXPENSE').map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_EXPENSE[index % COLORS_EXPENSE.length]} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: any) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value)} contentStyle={{ backgroundColor: '#1D1D41', borderColor: '#2D2D50', color: 'white' }} />
                                <Legend verticalAlign="middle" align="right" layout="vertical" iconSize={8} wrapperStyle={{ fontSize: '10px', color: '#8C8C9E' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function processCategoryData(transactions: any[], type: string) {
    const map = new Map();
    transactions.filter(t => t.type === type).forEach(t => {
        const current = map.get(t.category) || 0;
        map.set(t.category, current + t.amount);
    });
    return Array.from(map.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // Top 5 categories
}
