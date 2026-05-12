'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Percent,
    Calendar,
    Download,
    Filter,
    Search,
    ArrowLeft,
    Scale,
    Landmark,
    FileText
} from 'lucide-react';
import { toast } from 'sonner';

export default function ImpostosPage() {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        fetchTaxReport();
    }, []);

    const fetchTaxReport = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/taxes/report');
            if (res.ok) {
                setData(await res.json());
            } else {
                toast.error('Erro ao carregar dados fiscais.');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão ao servidor.');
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
                <p>A carregar relatório de impostos...</p>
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
                        <h1 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>Gestão de Impostos</h1>
                    </div>
                    <p style={{ color: '#64748b', margin: 0 }}>Monitoramento de IVA, Retenções e Imposto de Selo.</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => toast.info('A preparar exportação...')}
                        style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.8rem 1.5rem', borderRadius: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' }}
                    >
                        <Download size={18} />
                        Exportar Declarações
                    </button>
                </div>
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {[
                    { label: 'IVA Liquidado', value: data?.iva?.current || 0, icon: Percent, color: '#3b82f6' },
                    { label: 'Retenção na Fonte', value: data?.retention?.current || 0, icon: Scale, color: '#10b981' },
                    { label: 'Imposto de Selo', value: data?.stampDuty?.current || 0, icon: Landmark, color: '#f59e0b' }
                ].map((stat, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div style={{ background: `${stat.color}15`, color: stat.color, padding: '0.8rem', borderRadius: '12px' }}>
                                <stat.icon size={20} />
                            </div>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</p>
                        <h3 style={{ margin: '0.5rem 0 0 0', fontSize: '1.5rem', fontWeight: '800' }}>{formatCurrency(stat.value)}</h3>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <FileText size={20} color="#38bdf8" />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Histórico de Apuramento</h3>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <th style={{ textAlign: 'left', padding: '1rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>PERÍODO</th>
                            <th style={{ textAlign: 'left', padding: '1rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>TIPO</th>
                            <th style={{ textAlign: 'right', padding: '1rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>BASE</th>
                            <th style={{ textAlign: 'right', padding: '1rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>VALOR</th>
                            <th style={{ textAlign: 'center', padding: '1rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>ESTADO</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(data?.history || []).length === 0 ? (
                            <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Sem registos fiscais localizados.</td></tr>
                        ) : (
                            data.history.map((row: any, i: number) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                    <td style={{ padding: '1.2rem 2rem', fontWeight: '700' }}>{row.period}</td>
                                    <td style={{ padding: '1.2rem 2rem', color: '#94a3b8' }}>{row.type}</td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'right', color: '#64748b' }}>{formatCurrency(row.taxBase)}</td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'right', fontWeight: '800' }}>{formatCurrency(row.taxAmount)}</td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'center' }}>
                                        <span style={{ background: row.status === 'LIQUIDADO' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: row.status === 'LIQUIDADO' ? '#10b981' : '#f59e0b', padding: '0.3rem 0.8rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700' }}>
                                            {row.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
