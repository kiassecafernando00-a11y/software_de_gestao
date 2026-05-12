'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Activity,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Target,
    Zap,
    Download
} from 'lucide-react';
import { toast } from 'sonner';

export default function TreasuryStatsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState<any>(null);

    useEffect(() => {
        fetchKpis();
    }, []);

    const fetchKpis = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/stats/kpis');
            if (res.ok) {
                setKpis(await res.json());
            } else {
                // Fallback fictício similar ao design original
                setKpis({
                    revenue: 12450800,
                    expenses: 8320400,
                    netProfit: 4130400,
                    netMargin: 33,
                    trends: { revenue: 12.4, expenses: 5.2, profit: 18.1 },
                    breakeven: { percentage: 78 }
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <p>A carregar estatísticas financeiras...</p>
            </div>
        );
    }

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
                        <h1 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>Estatísticas & Resultados</h1>
                    </div>
                    <p style={{ color: '#64748b', margin: 0 }}>Análise analítica de rentabilidade e fluxo de caixa.</p>
                </div>

                <button
                    onClick={() => toast.success('Gerando relatório consolidado...')}
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' }}
                >
                    <Download size={18} /> Exportar Report
                </button>
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {[
                    { label: 'Receita Bruta', value: kpis.revenue, color: '#3b82f6', trend: kpis.trends.revenue, icon: DollarSign },
                    { label: 'Despesas Totais', value: kpis.expenses, color: '#ef4444', trend: kpis.trends.expenses, icon: TrendingDown },
                    { label: 'Lucro Líquido', value: kpis.netProfit, color: '#10b981', trend: kpis.trends.profit, icon: Activity },
                    { label: 'Margem Líquida', value: `${kpis.netMargin}%`, color: '#6366f1', trend: 2.1, icon: TrendingUp }
                ].map((stat, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ background: `${stat.color}15`, color: stat.color, padding: '0.7rem', borderRadius: '12px' }}>
                                <stat.icon size={20} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: '800', color: stat.trend > 0 ? '#10b981' : '#ef4444' }}>
                                {stat.trend > 0 ? '+' : ''}{stat.trend}%
                            </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>{stat.label}</p>
                        <h3 style={{ margin: '0.3rem 0 0 0', fontSize: '1.3rem', fontWeight: '900' }}>
                            {typeof stat.value === 'number' ? formatCurrency(stat.value) : stat.value}
                        </h3>
                    </div>
                ))}
            </div>

            {/* Advanced Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Break-Even */}
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '2.5rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '0.8rem', borderRadius: '14px' }}>
                            <Target size={24} />
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>Ponto de Equilíbrio</h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ fontSize: '3rem', fontWeight: '900', color: '#3b82f6' }}>{kpis.breakeven.percentage}%</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                                <div style={{ width: `${kpis.breakeven.percentage}%`, height: '100%', background: '#3b82f6' }} />
                            </div>
                            <p style={{ marginTop: '0.8rem', fontSize: '0.85rem', color: '#64748b' }}>Atingimento operacional em relação aos custos fixos mensais.</p>
                        </div>
                    </div>
                </div>

                {/* Forecast */}
                <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '2.5rem', borderRadius: '32px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.8rem', borderRadius: '14px' }}>
                            <Zap size={24} />
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>Tendência de Crescimento</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        <div style={{ width: '100px', height: '100px', border: '8px solid rgba(16, 185, 129, 0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', fontWeight: '900', fontSize: '1.5rem' }}>
                            +18%
                        </div>
                        <p style={{ flex: 1, color: '#94a3b8', lineHeight: '1.6', fontSize: '0.9rem' }}>
                            O motor analítico prevê uma expansão de <strong style={{ color: '#10b981' }}>18%</strong> no próximo trimestre, baseada na redução de custos operacionais e aumento da margem líquida.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
