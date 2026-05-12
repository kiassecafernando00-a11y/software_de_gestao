'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    BarChart3,
    FileCheck,
    XCircle,
    Clock,
    RefreshCw,
    Calendar,
    ArrowLeft,
    TrendingUp,
    ShieldCheck,
    Activity
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie
} from 'recharts';
import { toast } from 'sonner';

export default function AGTGraphsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/agt/stats/billing');
            if (res.ok) {
                setData(await res.json());
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao sincronizar métricas de facturação.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <p>A carregar estatísticas AGT...</p>
            </div>
        );
    }

    const COLORS = ['#10b981', '#3b82f6', '#ef4444'];
    const pieData = [
        { name: 'Pagos', value: data?.statusCounts?.PAID || 0 },
        { name: 'Rascunhos', value: data?.statusCounts?.DRAFT || 0 },
        { name: 'Cancelados', value: data?.statusCounts?.CANCELLED || 0 },
    ];

    return (
        <div style={{ padding: '2rem', minHeight: '100vh', background: '#020617', color: '#f8fafc' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <button
                            onClick={() => router.push('/tesouraria')}
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: '#94a3b8', padding: '0.6rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <h1 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>Métricas de Facturação</h1>
                    </div>
                    <p style={{ color: '#64748b', margin: 0 }}>Análise de desempenho fiscal e documentos submetidos.</p>
                </div>

                <button
                    onClick={fetchStats}
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' }}
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Actualizar Dados
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                {/* Main Graph */}
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <TrendingUp size={20} color="#10b981" />
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>Volume de Vendas Diário (AOA)</h3>
                    </div>

                    <div style={{ height: '400px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data?.dailyBilling}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="date"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    tickFormatter={(val) => val.split('-').reverse().join('/')}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#10b981' }}
                                />
                                <Bar dataKey="total" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Sidebar Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                        <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '1rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Distribuição</h4>
                        <div style={{ height: '200px', position: 'relative' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900' }}>{pieData.reduce((a, b) => a + b.value, 0)}</p>
                                <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Total</p>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {pieData.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[idx] }}></div>
                                        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{item.name}</span>
                                    </div>
                                    <span style={{ fontWeight: '700' }}>{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(56, 189, 248, 0.1))', padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                            <ShieldCheck size={20} color="#10b981" />
                            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase' }}>Status AGT</h4>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, lineHeight: '1.5' }}>
                            Motor de facturação certificado e operando em plena conformidade com as normas fiscais vigentes.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
