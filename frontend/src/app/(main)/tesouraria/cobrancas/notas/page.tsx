'use client';

import React, { useState, useEffect } from 'react';
import {
    Search,
    Filter,
    Mail,
    Phone,
    Banknote,
    ArrowLeft,
    TrendingDown,
    RefreshCw,
    X,
    ChevronRight,
    Send,
    History,
    AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface UnpaidInvoice {
    id: string;
    documentRef: string;
    clientName: string;
    clientContact: string;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    dueDate: string;
    isOverdue: boolean;
    daysOverdue: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export default function DebtCollectionPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<UnpaidInvoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUnpaidInvoices();
    }, []);

    const fetchUnpaidInvoices = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/invoices/unpaid');
            if (res.ok) {
                setInvoices(await res.json());
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao carregar dados de cobrança.');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const filteredInvoices = invoices.filter(inv =>
        inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.documentRef.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <p>A carregar mapa de cobranças...</p>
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
                        <h1 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>Notas de Cobrança</h1>
                    </div>
                    <p style={{ color: '#64748b', margin: 0 }}>Gestão de faturas pendentes e protocolos de recuperação.</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '350px' }}>
                        <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={18} />
                        <input
                            type="text"
                            placeholder="Buscar cliente ou documento..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.8rem 1rem 0.8rem 3rem', borderRadius: '12px', color: 'white', outline: 'none' }}
                        />
                    </div>
                    <button
                        onClick={fetchUnpaidInvoices}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: 'white', padding: '0.8rem', borderRadius: '12px', cursor: 'pointer' }}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <th style={{ textAlign: 'left', padding: '1.2rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>CLIENTE / DOCUMENTO</th>
                            <th style={{ textAlign: 'center', padding: '1.2rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>VENCIMENTO</th>
                            <th style={{ textAlign: 'center', padding: '1.2rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>ESTADO</th>
                            <th style={{ textAlign: 'right', padding: '1.2rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>PENDENTE</th>
                            <th style={{ textAlign: 'right', padding: '1.2rem 2rem', color: '#64748b', fontSize: '0.8rem' }}>AÇÕES</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.length === 0 ? (
                            <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Nenhuma cobrança pendente.</td></tr>
                        ) : (
                            filteredInvoices.map((inv) => (
                                <tr key={inv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                    <td style={{ padding: '1.2rem 2rem' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '700', color: 'white' }}>{inv.clientName}</span>
                                            <span style={{ fontSize: '0.75rem', color: '#38bdf8' }}>{inv.documentRef}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.85rem' }}>{new Date(inv.dueDate).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'center' }}>
                                        <span style={{
                                            background: inv.isOverdue ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                            color: inv.isOverdue ? '#ef4444' : '#10b981',
                                            padding: '0.3rem 0.8rem',
                                            borderRadius: '8px',
                                            fontSize: '0.75rem',
                                            fontWeight: '700'
                                        }}>
                                            {inv.isOverdue ? `${inv.daysOverdue} dias de atraso` : 'Em dia'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '800', color: '#ef4444', fontSize: '1rem' }}>{formatCurrency(inv.pendingAmount)}</span>
                                            {inv.paidAmount > 0 && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Pago: {formatCurrency(inv.paidAmount)}</span>}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.2rem 2rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => toast.info('A preparar aviso...')}
                                                style={{ background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.2)', padding: '0.5rem 0.8rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}
                                            >
                                                <Send size={14} />
                                            </button>
                                            <button
                                                onClick={() => toast.info('Abrindo liquidação...')}
                                                style={{ background: '#f8fafc', color: '#020617', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}
                                            >
                                                Liquidar
                                            </button>
                                        </div>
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
