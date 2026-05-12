'use client';

import { useState, useEffect } from 'react';
import { Search, Calendar, User, ChevronDown, ChevronUp, AlertCircle, CheckCircle, Clock, Filter } from 'lucide-react';

export default function AdminCashReportPage() {
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedSession, setExpandedSession] = useState<string | null>(null);

    // Filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedUser, setSelectedUser] = useState('all');
    const [users, setUsers] = useState<any[]>([]);

    useEffect(() => {
        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        setStartDate(today);
        setEndDate(today);
        fetchUsers();
    }, []);

    useEffect(() => {
        if (startDate && endDate) {
            fetchReport();
        }
    }, [startDate, endDate, selectedUser]);

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/admin/users');
            if (res.ok) setUsers(await res.json());
        } catch (error) {
            console.error(error);
        }
    };

    const fetchReport = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({
                startDate,
                endDate,
                userId: selectedUser
            });
            const res = await fetch(`/api/admin/reports/cash-sessions?${query}`);
            if (res.ok) {
                setSessions(await res.json());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (id: string) => {
        setExpandedSession(expandedSession === id ? null : id);
    };

    // Styles (matching Employees page)
    const glassCard = {
        backgroundColor: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '1rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    };

    const inputStyle = {
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'white',
        padding: '0.8rem',
        borderRadius: '0.75rem',
        width: '100%',
        outline: 'none',
        fontSize: '0.95rem',
        transition: 'all 0.2s',
    };

    const tableHeaderStyle = {
        padding: '1.2rem',
        textAlign: 'left' as const,
        fontSize: '0.75rem',
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        borderBottom: '1px solid rgba(255,255,255,0.1)'
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#020617',
            backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 50%)',
            color: 'white',
            fontFamily: 'system-ui, sans-serif',
            padding: '2rem'
        }}>
            <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '3rem' }}>
                    <h1 style={{
                        fontSize: '3rem',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        letterSpacing: '-0.02em',
                        margin: 0,
                        background: 'linear-gradient(to right, #fff, #94a3b8)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Relatório de Caixa (Admin)
                    </h1>
                    <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1.1rem', fontWeight: '300' }}>
                        Visualize a atividade detalhada de todos os caixas.
                    </p>
                </div>

                {/* Filters */}
                <div style={{ ...glassCard, padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: '1 1 200px' }}>
                        <label style={{
                            display: 'block',
                            color: '#94a3b8',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: '0.5rem'
                        }}>
                            Data Início
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ flex: '1 1 200px' }}>
                        <label style={{
                            display: 'block',
                            color: '#94a3b8',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: '0.5rem'
                        }}>
                            Data Fim
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ flex: '1 1 250px' }}>
                        <label style={{
                            display: 'block',
                            color: '#94a3b8',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: '0.5rem'
                        }}>
                            Operador
                        </label>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                        >
                            <option value="all" style={{ backgroundColor: '#0f172a' }}>Todos os Operadores</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id} style={{ backgroundColor: '#0f172a' }}>{u.name}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={fetchReport}
                        style={{
                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            color: 'white',
                            border: 'none',
                            padding: '0.8rem 2rem',
                            borderRadius: '0.75rem',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.95rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 0 20px rgba(59, 130, 246, 0.4)',
                            transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <Search size={18} />
                        Filtrar
                    </button>
                </div>

                {/* Table */}
                <div style={{ ...glassCard, overflow: 'hidden', padding: 0 }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
                                    <th style={{ ...tableHeaderStyle, paddingLeft: '2rem' }}>OPERADOR</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>ABERTURA</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>FECHAMENTO</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>REGISTRADO</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>DECLARADO</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>STATUS</th>
                                    <th style={{ ...tableHeaderStyle, paddingRight: '2rem', textAlign: 'center' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Carregando...</td></tr>
                                ) : sessions.length === 0 ? (
                                    <tr><td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Nenhum registro encontrado.</td></tr>
                                ) : sessions.map((session, index) => {
                                    const diff = (session.declaredTotal || 0) - session.calculatedTotal;
                                    const hasDifference = Math.abs(diff) > 0.01;
                                    const isOpen = !session.endTime;

                                    return (
                                        <>
                                            <tr
                                                key={session.id}
                                                style={{
                                                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                                                    backgroundColor: expandedSession === session.id ? 'rgba(255,255,255,0.05)' : (index % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)'),
                                                    cursor: 'pointer',
                                                    transition: 'background 0.2s'
                                                }}
                                                onClick={() => toggleExpand(session.id)}
                                                onMouseOver={(e) => (e.currentTarget as HTMLTableRowElement).style.backgroundColor = 'rgba(255,255,255,0.05)'}
                                                onMouseOut={(e) => (e.currentTarget as HTMLTableRowElement).style.backgroundColor = expandedSession === session.id ? 'rgba(255,255,255,0.05)' : (index % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)')}
                                            >
                                                <td style={{ padding: '1.2rem 1.2rem 1.2rem 2rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                        <div style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            borderRadius: '12px',
                                                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                                            color: 'white',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontWeight: 'bold',
                                                            fontSize: '1.1rem',
                                                            border: '1px solid rgba(255,255,255,0.1)'
                                                        }}>
                                                            {session.user.name[0].toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: '600', color: 'white', fontSize: '0.95rem' }}>{session.user.name}</div>
                                                            <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'monospace', marginTop: '2px' }}>
                                                                {session.user.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                                    <div style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>
                                                        {new Date(session.startTime).toLocaleDateString('pt-AO')}
                                                    </div>
                                                    <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>
                                                        {new Date(session.startTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                                    {isOpen ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '1rem',
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            textTransform: 'uppercase',
                                                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                                                            color: '#22c55e',
                                                            border: '1px solid rgba(34, 197, 94, 0.2)'
                                                        }}>
                                                            ABERTO
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <div style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: '500' }}>
                                                                {new Date(session.endTime).toLocaleDateString('pt-AO')}
                                                            </div>
                                                            <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>
                                                                {new Date(session.endTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1.2rem', fontWeight: '700', color: 'white', textAlign: 'center', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.calculatedTotal)}
                                                </td>
                                                <td style={{ padding: '1.2rem', fontWeight: '700', color: 'white', textAlign: 'center', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                                                    {session.declaredTotal !== null ? new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.declaredTotal) : '-'}
                                                </td>
                                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                                    {hasDifference && !isOpen ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '1rem',
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            whiteSpace: 'nowrap',
                                                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                            color: '#ef4444',
                                                            border: '1px solid rgba(239, 68, 68, 0.2)'
                                                        }}>
                                                            {diff < 0 ? 'Falta: ' : 'Sobra: '}
                                                            {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(Math.abs(diff))}
                                                        </span>
                                                    ) : !isOpen ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '1rem',
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                                                            color: '#22c55e',
                                                            border: '1px solid rgba(34, 197, 94, 0.2)'
                                                        }}>
                                                            OK
                                                        </span>
                                                    ) : null}
                                                </td>
                                                <td style={{ padding: '1.2rem 2rem 1.2rem 1.2rem', textAlign: 'center', color: '#94a3b8' }}>
                                                    {expandedSession === session.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                                </td>
                                            </tr>

                                            {/* Expanded Details */}
                                            {expandedSession === session.id && (
                                                <tr>
                                                    <td colSpan={7} style={{ padding: 0, background: 'rgba(0,0,0,0.3)' }}>
                                                        <div style={{ padding: '2rem' }}>
                                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                                                {/* Income Table */}
                                                                <div>
                                                                    <h4 style={{
                                                                        fontWeight: 'bold',
                                                                        marginBottom: '1rem',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '0.5rem',
                                                                        color: '#34d399',
                                                                        fontSize: '1.1rem'
                                                                    }}>
                                                                        <CheckCircle size={20} /> Entradas (Vendas)
                                                                    </h4>
                                                                    <div style={{
                                                                        background: 'rgba(30, 41, 59, 0.4)',
                                                                        borderRadius: '0.75rem',
                                                                        overflow: 'hidden',
                                                                        border: '1px solid rgba(255,255,255,0.05)'
                                                                    }}>
                                                                        <table style={{ width: '100%', fontSize: '0.95rem' }}>
                                                                            <thead style={{ background: 'rgba(5, 150, 105, 0.2)', color: '#34d399' }}>
                                                                                <tr>
                                                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 'bold' }}>Descrição</th>
                                                                                    <th style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.8rem', fontWeight: 'bold' }}>Valor</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {session.transactions.filter((t: any) => t.type === 'INCOME').length === 0 ? (
                                                                                    <tr><td colSpan={2} style={{ padding: '1rem', textAlign: 'center', color: '#64748b' }}>Nenhuma venda registrada.</td></tr>
                                                                                ) : (
                                                                                    session.transactions.filter((t: any) => t.type === 'INCOME').map((t: any) => (
                                                                                        <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                                            <td style={{ padding: '0.75rem', color: 'white', fontWeight: '500' }}>{t.description || 'Venda'}</td>
                                                                                            <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: '700', color: '#34d399', fontFamily: 'monospace' }}>
                                                                                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(t.amount)}
                                                                                            </td>
                                                                                        </tr>
                                                                                    ))
                                                                                )}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>

                                                                {/* Expenses Table */}
                                                                <div>
                                                                    <h4 style={{
                                                                        fontWeight: 'bold',
                                                                        marginBottom: '1rem',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '0.5rem',
                                                                        color: '#f87171',
                                                                        fontSize: '1.1rem'
                                                                    }}>
                                                                        <AlertCircle size={20} /> Saídas (Despesas)
                                                                    </h4>
                                                                    <div style={{
                                                                        background: 'rgba(30, 41, 59, 0.4)',
                                                                        borderRadius: '0.75rem',
                                                                        overflow: 'hidden',
                                                                        border: '1px solid rgba(255,255,255,0.05)'
                                                                    }}>
                                                                        <table style={{ width: '100%', fontSize: '0.95rem' }}>
                                                                            <thead style={{ background: 'rgba(220, 38, 38, 0.2)', color: '#f87171' }}>
                                                                                <tr>
                                                                                    <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 'bold' }}>Motivo</th>
                                                                                    <th style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.8rem', fontWeight: 'bold' }}>Valor</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {session.transactions.filter((t: any) => t.type === 'EXPENSE').map((t: any) => (
                                                                                    <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                                        <td style={{ padding: '0.75rem', color: 'white', fontWeight: '500' }}>
                                                                                            {t.description} <span style={{ color: '#64748b', fontSize: '0.75rem', fontStyle: 'italic' }}>(Direta)</span>
                                                                                        </td>
                                                                                        <td style={{ padding: '0.75rem', textAlign: 'right', color: '#f87171', fontWeight: '700', fontFamily: 'monospace' }}>
                                                                                            -{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(t.amount)}
                                                                                        </td>
                                                                                    </tr>
                                                                                ))}

                                                                                {session.expenseRequests?.map((r: any) => (
                                                                                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                                                        <td style={{ padding: '0.75rem', color: 'white', fontWeight: '500' }}>
                                                                                            {r.reason} <span style={{ color: '#64748b', fontSize: '0.75rem', fontStyle: 'italic' }}>({r.status})</span>
                                                                                        </td>
                                                                                        <td style={{ padding: '0.75rem', textAlign: 'right', color: '#f87171', fontWeight: '700', fontFamily: 'monospace' }}>
                                                                                            -{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(r.amount)}
                                                                                        </td>
                                                                                    </tr>
                                                                                ))}

                                                                                {session.transactions.filter((t: any) => t.type === 'EXPENSE').length === 0 && (!session.expenseRequests || session.expenseRequests.length === 0) && (
                                                                                    <tr><td colSpan={2} style={{ padding: '1rem', textAlign: 'center', color: '#64748b' }}>Nenhuma saída registrada.</td></tr>
                                                                                )}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
