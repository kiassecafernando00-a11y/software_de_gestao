'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
    Gift,
    Users,
    Heart,
    ArrowLeft,
    Trophy,
    Gem,
    TrendingUp,
    ChevronRight,
    Star,
    Zap
} from 'lucide-react';

export default function BonificacoesPage() {
    const router = useRouter();

    return (
        <div style={{ padding: '3rem 2rem', minHeight: '100vh', background: '#020617', color: '#f8fafc' }}>
            {/* Header */}
            <div style={{ marginBottom: '4rem' }}>
                <button
                    onClick={() => router.push('/tesouraria')}
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: '#94a3b8', padding: '0.6rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 style={{ fontSize: '3rem', fontWeight: '900', margin: 0, letterSpacing: '-1px' }}>
                    Bonificações & <span style={{ color: '#f97316' }}>Incentivos</span>
                </h1>
                <p style={{ color: '#64748b', fontSize: '1.2rem', marginTop: '0.5rem' }}>Estratégias de motivação e fidelização de equipas e clientes.</p>
            </div>

            {/* Content Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
                {/* Team Incentives */}
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '3rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316', padding: '1rem', borderRadius: '16px', width: 'fit-content', marginBottom: '2rem' }}>
                        <Users size={32} />
                    </div>
                    <h3 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '1rem' }}>Incentivos de Equipa</h3>
                    <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: '2rem' }}>
                        Configure metas de produtividade, bónus por performance e comissões automáticas para a sua força de vendas.
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {['Metas Trimestrais', 'Comissões de Venda', 'Prémios de Eficiência'].map((item, i) => (
                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>
                                <div style={{ width: '6px', height: '6px', background: '#f97316', borderRadius: '50%' }} /> {item}
                            </li>
                        ))}
                    </ul>
                    <button style={{ width: '100%', background: '#f8fafc', color: '#020617', border: 'none', padding: '1.2rem', borderRadius: '16px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        Gerir Estratégia <ChevronRight size={18} />
                    </button>
                    <Trophy size={150} style={{ position: 'absolute', bottom: '-20px', right: '-20px', opacity: '0.03', pointerEvents: 'none' }} />
                </div>

                {/* Loyalty */}
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '3rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', padding: '1rem', borderRadius: '16px', width: 'fit-content', marginBottom: '2rem' }}>
                        <Heart size={32} />
                    </div>
                    <h3 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '1rem' }}>Fidelização Cliente</h3>
                    <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: '2rem' }}>
                        Programas de retenção, cashback e protocolos exclusivos para clientes de alto valor estratégico.
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {['Cashback Automático', 'Protocolos VIP', 'Descontos Progressivos'].map((item, i) => (
                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>
                                <div style={{ width: '6px', height: '6px', background: '#f43f5e', borderRadius: '50%' }} /> {item}
                            </li>
                        ))}
                    </ul>
                    <button style={{ width: '100%', background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '1.2rem', borderRadius: '16px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        Configurar Campanhas <ChevronRight size={18} />
                    </button>
                    <Gem size={150} style={{ position: 'absolute', bottom: '-20px', right: '-20px', opacity: '0.03', pointerEvents: 'none' }} />
                </div>
            </div>

            {/* Summary Footer */}
            <div style={{ marginTop: '3rem', padding: '2rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.1)', borderRadius: '24px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <TrendingUp size={24} color="#10b981" />
                <p style={{ margin: 0, color: '#94a3b8', fontWeight: '500' }}>
                    <strong style={{ color: '#f8fafc' }}>Insight:</strong> O sistema de bónus registou um aumento de <span style={{ color: '#10b981' }}>24.5%</span> na performance de vendas nos últimos 90 dias.
                </p>
            </div>
        </div>
    );
}
