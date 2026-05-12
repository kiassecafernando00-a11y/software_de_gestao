'use client';

import { useState, useEffect } from 'react';
import { FileX, Search, ArrowLeft, Printer, AlertTriangle, RefreshCw, Shield, Calendar, User, ReceiptText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function DocumentosAnuladosPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => { fetchAnulados(); }, []);

    async function fetchAnulados() {
        try {
            setLoading(true);
            setRefreshing(true);
            const res = await fetch('/api/invoices?status=CANCELLED');
            const data = await res.json();
            setInvoices(Array.isArray(data) ? data : []);
        } catch {
            toast.error('Erro ao carregar documentos anulados');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.client?.name || inv.customerName || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const fmtAOA = (v: number) =>
        new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

    const totalAnulado = invoices.reduce((s, i) => s + (i.total || 0), 0);

    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(circle at 10% 10%, #1e293b 0%, #0f172a 100%)',
            padding: '2rem 3rem',
            color: 'white',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>

            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2.5rem',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                paddingBottom: '1.5rem'
            }}>
                <div>
                    <h1 style={{
                        fontSize: '2.5rem',
                        fontWeight: '900',
                        letterSpacing: '-2px',
                        background: 'linear-gradient(to right, #fca5a5 30%, #ef4444 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        margin: 0,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                    }}>
                        <div style={{
                            width: '52px', height: '52px',
                            borderRadius: '16px',
                            background: 'rgba(239,68,68,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 0 30px rgba(239,68,68,0.15), inset 0 0 15px rgba(239,68,68,0.05)'
                        }}>
                            <FileX size={26} color="#ef4444" />
                        </div>
                        Documentos Anulados
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 8px #ef4444', display: 'inline-block' }} />
                        Registo centralizado de documentos cancelados para auditoria AGT
                    </p>
                </div>
                <button
                    onClick={() => router.back()}
                    style={{
                        background: 'rgba(255,255,255,0.04)',
                        color: '#94a3b8',
                        border: '1px solid rgba(255,255,255,0.08)',
                        padding: '0.8rem 1.5rem',
                        borderRadius: '14px',
                        fontWeight: '800',
                        fontSize: '0.8rem',
                        display: 'flex', alignItems: 'center', gap: '0.6rem',
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                        cursor: 'pointer', transition: 'all 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                >
                    <ArrowLeft size={16} /> Voltar
                </button>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                    { label: 'Total Anulados', value: invoices.length.toString(), sub: 'Documentos', icon: FileX, color: '#ef4444', glow: 'rgba(239,68,68,0.15)' },
                    { label: 'Valor Total Anulado', value: fmtAOA(totalAnulado), sub: 'Kwanzas', icon: ReceiptText, color: '#f59e0b', glow: 'rgba(245,158,11,0.15)' },
                    { label: 'Conformidade', value: 'AGT', sub: 'Registo auditável', icon: Shield, color: '#10b981', glow: 'rgba(16,185,129,0.15)' },
                ].map(card => (
                    <div key={card.label} style={{
                        background: 'rgba(30,41,59,0.4)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '20px',
                        border: '1px solid rgba(255,255,255,0.05)',
                        padding: '1.5rem',
                        display: 'flex', alignItems: 'center', gap: '1.2rem',
                        boxShadow: `0 0 40px ${card.glow}`
                    }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: '14px',
                            background: `rgba(${card.color === '#ef4444' ? '239,68,68' : card.color === '#f59e0b' ? '245,158,11' : '16,185,129'},0.1)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <card.icon size={22} color={card.color} />
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.65rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{card.label}</p>
                            <p style={{ margin: '0.2rem 0 0', fontSize: '1.4rem', fontWeight: '900', color: card.color, letterSpacing: '-1px' }}>{card.value}</p>
                            <p style={{ margin: 0, fontSize: '0.65rem', color: '#475569', fontWeight: '600' }}>{card.sub}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search & Refresh Bar */}
            <div style={{
                background: 'rgba(30,41,59,0.4)',
                backdropFilter: 'blur(20px)',
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.05)',
                padding: '1.2rem 1.5rem',
                marginBottom: '1.5rem',
                display: 'flex', alignItems: 'center', gap: '1rem'
            }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                    <input
                        type="text"
                        placeholder="Procurar por número de documento ou cliente..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            background: 'rgba(15,23,42,0.6)',
                            border: '1px solid rgba(255,255,255,0.06)',
                            borderRadius: '12px',
                            padding: '0.8rem 1rem 0.8rem 2.8rem',
                            color: 'white', fontSize: '0.9rem', outline: 'none',
                            boxSizing: 'border-box', transition: 'border-color 0.2s'
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(239,68,68,0.3)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                    />
                </div>
                <button
                    onClick={fetchAnulados}
                    disabled={refreshing}
                    style={{
                        background: 'rgba(239,68,68,0.1)',
                        color: '#ef4444',
                        border: '1px solid rgba(239,68,68,0.2)',
                        padding: '0.8rem 1.4rem',
                        borderRadius: '12px',
                        fontWeight: '800', fontSize: '0.75rem',
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px',
                        opacity: refreshing ? 0.6 : 1, transition: 'all 0.2s',
                        whiteSpace: 'nowrap'
                    }}
                >
                    <RefreshCw size={14} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                    Actualizar
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '5rem', color: '#475569' }}>
                    <RefreshCw size={32} style={{ opacity: 0.3, margin: '0 auto 1rem', display: 'block', animation: 'spin 1s linear infinite' }} />
                    <p style={{ fontWeight: '600' }}>A carregar registos...</p>
                </div>
            ) : filteredInvoices.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '5rem 2rem',
                    background: 'rgba(30,41,59,0.2)',
                    borderRadius: '28px',
                    border: '2px dashed rgba(239,68,68,0.15)'
                }}>
                    <div style={{
                        width: '80px', height: '80px',
                        borderRadius: '24px',
                        background: 'rgba(239,68,68,0.08)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 1.5rem'
                    }}>
                        <FileX size={40} color="#ef4444" style={{ opacity: 0.5 }} />
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#94a3b8', marginBottom: '0.5rem' }}>
                        {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum documento anulado'}
                    </h3>
                    <p style={{ color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>
                        {searchTerm
                            ? `Não foram encontrados documentos para "${searchTerm}".`
                            : 'Todos os documentos cancelados aparecerão aqui para fins de auditoria AGT.'
                        }
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {filteredInvoices.map(inv => (
                        <div
                            key={inv.id}
                            style={{
                                background: 'rgba(30,41,59,0.35)',
                                backdropFilter: 'blur(20px)',
                                borderRadius: '20px',
                                border: '1px solid rgba(239,68,68,0.1)',
                                padding: '1.5rem 2rem',
                                display: 'flex', alignItems: 'center', gap: '2rem',
                                transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)'
                            }}
                            onMouseOver={e => {
                                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
                                e.currentTarget.style.background = 'rgba(30,41,59,0.55)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseOut={e => {
                                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.1)';
                                e.currentTarget.style.background = 'rgba(30,41,59,0.35)';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            {/* Badge */}
                            <div style={{
                                width: '50px', height: '50px', borderRadius: '14px',
                                background: 'rgba(239,68,68,0.08)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                            }}>
                                <FileX size={22} color="#ef4444" />
                            </div>

                            {/* Doc Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.4rem' }}>
                                    <span style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: '900', color: '#fca5a5' }}>
                                        {inv.invoiceNo || `#${inv.id.slice(0, 8)}`}
                                    </span>
                                    <span style={{
                                        fontSize: '0.6rem', fontWeight: '900', padding: '0.2rem 0.7rem',
                                        borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '1px',
                                        background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)'
                                    }}>● ANULADO</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: '700', color: '#f1f5f9' }}>
                                        <User size={13} color="#64748b" />
                                        {inv.client?.name || inv.customerName || 'Consumidor Final'}
                                    </span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>
                                        <Calendar size={12} />
                                        Emitido: {new Date(inv.date).toLocaleDateString('pt-AO')}
                                    </span>
                                    {inv.cancelledAt && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#ef4444', fontWeight: '600', opacity: 0.8 }}>
                                            <FileX size={12} />
                                            Anulado: {new Date(inv.cancelledAt).toLocaleDateString('pt-AO')}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Reason Box */}
                            <div style={{
                                background: 'rgba(15,23,42,0.6)',
                                border: '1px solid rgba(245,158,11,0.1)',
                                borderRadius: '12px',
                                padding: '0.8rem 1.2rem',
                                maxWidth: '300px',
                                minWidth: '200px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                                    <AlertTriangle size={11} color="#f59e0b" />
                                    <span style={{ fontSize: '0.6rem', fontWeight: '900', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px' }}>Motivo</span>
                                </div>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.4 }}>
                                    "{inv.cancelReason || 'Motivo não especificado'}"
                                </p>
                            </div>

                            {/* Value + Action */}
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <p style={{ margin: '0 0 0.3rem', fontSize: '0.6rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Valor</p>
                                <p style={{ margin: '0 0 0.8rem', fontSize: '1.3rem', fontWeight: '900', color: '#cbd5e1', letterSpacing: '-0.5px' }}>
                                    {fmtAOA(inv.total)} <span style={{ fontSize: '0.65rem', opacity: 0.4 }}>Kz</span>
                                </p>
                                <button
                                    onClick={() => window.open(`/invoices/${inv.id}/print`, '_blank')}
                                    style={{
                                        background: 'rgba(255,255,255,0.04)',
                                        color: '#94a3b8',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: '10px',
                                        padding: '0.5rem 1rem',
                                        fontSize: '0.7rem', fontWeight: '800',
                                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem',
                                        textTransform: 'uppercase', transition: 'all 0.2s'
                                    }}
                                    onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
                                    onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#94a3b8'; }}
                                >
                                    <Printer size={13} /> Ver Cópia
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
