'use client';

import React, { useState, useEffect } from 'react';
import {
    Clock,
    Search,
    Filter,
    Lock,
    Unlock,
    Users,
    AlertTriangle,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';

interface Operator {
    name: string;
    email: string;
}

interface CashSession {
    id: string;
    operatorId: string;
    operatorName: string;
    openingBalance: number;
    currentBalance: number;
    openedAt: string;
    closedAt: string | null;
    status: string;
    difference: number;
    hasAnomaly: boolean;
}

export default function AllSessionsPage() {
    const [sessions, setSessions] = useState<CashSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state for Admin force-close
    const [selectedSession, setSelectedSession] = useState<CashSession | null>(null);
    const [closingAmount, setClosingAmount] = useState<number>(0);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/sessions');
            if (res.ok) {
                const data = await res.json();
                setSessions(data);
            }
        } catch (error) {
            console.error('Error fetching sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleForceClose = async () => {
        if (!selectedSession) return;
        setIsClosing(true);

        try {
            const res = await fetch(`/api/treasury/sessions/${selectedSession.id}/close`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ closingBalance: closingAmount, notes: 'Fundo encerrado forçosamente por Administração de Tesouraria.' })
            });

            if (res.ok) {
                toast.success('Turno encerrado com sucesso.');
                setSelectedSession(null);
                fetchSessions();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Erro ao encerrar turno.');
            }
        } catch (error) {
            toast.error('Falha na comunicação com o servidor.');
        } finally {
            setIsClosing(false);
        }
    };

    const filteredSessions = sessions.filter(s =>
        s.operatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeSessionsCount = sessions.filter(s => s.status === 'OPEN').length;
    const anomalySessionsCount = sessions.filter(s => s.hasAnomaly).length;

    return (
        <div style={{ padding: '2rem', minHeight: '100vh', background: '#020617' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.8rem', borderRadius: '16px', color: '#38bdf8' }}>
                            <Clock size={28} />
                        </div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white' }}>Todos os Turnos</h1>
                    </div>
                    <p style={{ color: '#64748b' }}>Visão Global Diária dos caixas de operadores e vendedores</p>
                </div>
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', padding: '1rem', borderRadius: '50%' }}>
                        <Unlock size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Turnos em Aberto (A decorrer)</p>
                        <h3 style={{ color: 'white', fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>{activeSessionsCount}</h3>
                    </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '50%' }}>
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Diferenças / Quebras (Histórico)</p>
                        <h3 style={{ color: 'white', fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>{anomalySessionsCount}</h3>
                    </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', padding: '1rem', borderRadius: '50%' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Total Operações</p>
                        <h3 style={{ color: 'white', fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>{sessions.length}</h3>
                    </div>
                </div>
            </div>

            {/* List Section */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', borderRadius: '32px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '350px' }}>
                        <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={16} />
                        <input
                            type="text"
                            placeholder="Procurar operador ou estado..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '0.6rem 1rem 0.6rem 2.8rem', color: 'white', outline: 'none' }}
                        />
                    </div>
                    <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.6rem 1rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Filter size={16} /> Filtrar Tabela
                    </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255, 255, 255, 0.01)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <th style={{ textAlign: 'left', padding: '1.2rem 2rem', color: '#64748b', fontWeight: '800' }}>OPERADOR</th>
                            <th style={{ textAlign: 'left', padding: '1.2rem', color: '#64748b', fontWeight: '800' }}>ESTADO</th>
                            <th style={{ textAlign: 'left', padding: '1.2rem', color: '#64748b', fontWeight: '800' }}>ABERTURA</th>
                            <th style={{ textAlign: 'left', padding: '1.2rem', color: '#64748b', fontWeight: '800' }}>FECHO</th>
                            <th style={{ textAlign: 'right', padding: '1.2rem', color: '#64748b', fontWeight: '800' }}>FUNDO MANEIO</th>
                            <th style={{ textAlign: 'right', padding: '1.2rem 2rem', color: '#64748b', fontWeight: '800' }}>SALDO FINAL</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>A carregar turnos...</td>
                            </tr>
                        ) : filteredSessions.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Nenhum turno encontrado.</td>
                            </tr>
                        ) : (
                            filteredSessions.map((s) => (
                                <tr key={s.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.01)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                                    <td style={{ padding: '1.2rem 2rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.6rem', borderRadius: '50%', color: 'white' }}>
                                                <Users size={18} />
                                            </div>
                                            <span style={{ color: 'white', fontWeight: '600' }}>{s.operatorName}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.2rem' }}>
                                        {s.status === 'OPEN' ? (
                                            <span style={{ fontWeight: '700', color: '#eab308', background: 'rgba(234, 179, 8, 0.1)', padding: '0.3rem 0.8rem', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Unlock size={14} /> Aberto
                                            </span>
                                        ) : (
                                            <span style={{ fontWeight: '700', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '0.3rem 0.8rem', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Lock size={14} /> Fechado
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.2rem', color: '#94a3b8' }}>{new Date(s.openedAt).toLocaleString('pt-PT')}</td>
                                    <td style={{ padding: '1.2rem', color: '#94a3b8' }}>{s.closedAt ? new Date(s.closedAt).toLocaleString('pt-PT') : '-'}</td>
                                    <td style={{ padding: '1.2rem', textAlign: 'right', color: '#cbd5e1' }}>
                                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(s.openingBalance)}
                                    </td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'right' }}>
                                        {s.status === 'OPEN' ? (
                                            <button
                                                onClick={() => { setSelectedSession(s); setClosingAmount(s.currentBalance || s.openingBalance); }}
                                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.4rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                                            >
                                                Forçar Fecho <Lock size={14} />
                                            </button>
                                        ) : (
                                            <span style={{ fontWeight: '800', color: s.hasAnomaly ? '#ef4444' : 'white' }}>
                                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(s.currentBalance)}
                                                {s.hasAnomaly && <AlertTriangle size={14} style={{ marginLeft: '0.5rem', display: 'inline-block' }} />}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Admin Force Close Modal */}
            {selectedSession && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
                    <div style={{ background: '#0f172a', width: '450px', borderRadius: '24px', border: '1px solid rgba(239, 68, 68, 0.3)', overflow: 'hidden' }}>
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <h3 style={{ color: '#ef4444', fontSize: '1.3rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertTriangle size={24} /> Encerramento Forçado
                            </h3>
                        </div>

                        <div style={{ padding: '2rem' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                                Está prestes a faturar o encerramento do turno de <strong>{selectedSession.operatorName}</strong> através do painel de administração da Tesouraria. Por favor confirme o saldo apurado fisicamente em caixa:
                            </p>

                            <label style={{ display: 'block', color: 'white', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '600' }}>Saldo Em Caixa (Numerário Apurado):</label>
                            <input
                                type="number"
                                value={closingAmount}
                                onChange={(e) => setClosingAmount(Number(e.target.value))}
                                style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: 'white', fontSize: '1.2rem', fontWeight: '700', outline: 'none', marginBottom: '1rem' }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Valor Registado: {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(selectedSession.currentBalance)}</span>
                                <span style={{ color: closingAmount !== selectedSession.currentBalance ? '#ef4444' : '#10b981', fontSize: '0.85rem', fontWeight: '700' }}>
                                    (Quebra: {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(closingAmount - selectedSession.currentBalance)})
                                </span>
                            </div>
                        </div>

                        <div style={{ padding: '1.5rem 2rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button onClick={() => setSelectedSession(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontWeight: '600' }}>
                                Cancelar
                            </button>
                            <button onClick={handleForceClose} disabled={isClosing} style={{ background: '#ef4444', border: 'none', color: 'white', padding: '0.6rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
                                {isClosing ? 'A Encerrar...' : 'Confirmar Encerramento'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
