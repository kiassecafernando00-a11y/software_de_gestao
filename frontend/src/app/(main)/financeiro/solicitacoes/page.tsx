'use client';

import { useState, useEffect } from 'react';
import { Plus, Check, X, Clock, DollarSign, FileText, Tag, Ban, CheckCircle2, Search, AlertCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations, useFormatter } from 'next-intl';
import { toast } from 'sonner';

export default function SolicitacoesDespesaPage() {
    const t = useTranslations('financial.requests');
    const format = useFormatter();
    const { data: session } = useSession();
    const isAdmin = (session?.user as any)?.role === 'ADMIN' || (session?.user as any)?.role === 'MANAGER';

    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        amount: '',
        category: 'Despesa Operacional',
        description: '',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/financeiro/requests');
            if (res.ok) {
                const data = await res.json();
                setRequests(data);
            }
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/financeiro/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setShowForm(false);
                setFormData({ amount: '', category: 'Despesa Operacional', description: '', date: new Date().toISOString().split('T')[0] });
                fetchRequests();
                toast.success('Solicitação enviada com sucesso!');
            } else {
                toast.error('Erro ao enviar solicitação.');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAction = async (id: string, status: 'COMPLETED' | 'REJECTED' | 'CANCELLED') => {
        try {
            const res = await fetch(`/api/financeiro/requests/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (res.ok) {
                fetchRequests();
            } else {
                toast.error('Erro ao processar solicitação.');
            }
        } catch (error) {
            console.error(error);
        }
    };

    // Filter Logic
    const filteredRequests = requests.filter(req =>
        req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.user?.name && req.user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        req.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'COMPLETED': return { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981', border: 'rgba(16, 185, 129, 0.2)' };
            case 'REJECTED': return { bg: 'rgba(239, 68, 68, 0.1)', text: '#ef4444', border: 'rgba(239, 68, 68, 0.2)' };
            case 'CANCELLED': return { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b', border: 'rgba(245, 158, 11, 0.2)' };
            default: return { bg: 'rgba(234, 179, 8, 0.1)', text: '#eab308', border: 'rgba(234, 179, 8, 0.2)' };
        }
    };

    const getStatusLabel = (status: string) => {
        return t(`status.${status}`) || status;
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

    const labelStyle = {
        color: '#94a3b8',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        marginBottom: '0.5rem',
        display: 'block'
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
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', flexWrap: 'wrap', gap: '1.5rem' }}>
                    <div>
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
                            {t('title')}
                        </h1>
                        <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1.1rem', fontWeight: '300', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Tag size={16} /> {t('subtitle')}
                        </p>
                    </div>

                    <button
                        onClick={() => setShowForm(!showForm)}
                        style={{
                            background: showForm ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            color: 'white',
                            border: showForm ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
                            padding: '1rem 2rem',
                            borderRadius: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.95rem',
                            boxShadow: showForm ? 'none' : '0 0 20px rgba(59, 130, 246, 0.4)',
                            transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => !showForm && (e.currentTarget.style.transform = 'translateY(-2px)')}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        {showForm ? <X size={20} /> : <Plus size={20} />}
                        {showForm ? t('cancelButton') : t('newRequest')}
                    </button>
                </div>

                {/* FORM */}
                {showForm && (
                    <div style={{ ...glassCard, padding: '2rem', marginBottom: '2rem' }}>
                        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0 }}>
                                <div style={{ padding: '0.5rem', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem' }}>
                                    <FileText style={{ color: '#3b82f6' }} size={20} />
                                </div>
                                {t('form.title')}
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                            <div style={{ position: 'relative' }}>
                                <label style={labelStyle}>{t('form.amount')}</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="any"
                                        value={formData.amount}
                                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                        placeholder="0.00"
                                        style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '1.1rem', paddingRight: '2.5rem' }}
                                    />
                                    <DollarSign size={16} style={{ color: '#94a3b8', position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                                </div>
                            </div>

                            <div>
                                <label style={labelStyle}>{t('form.date')}</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>{t('form.category')}</label>
                                <select
                                    style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option style={{ backgroundColor: '#0f172a' }} value="Despesa Operacional">{t('categories.operational')}</option>
                                    <option style={{ backgroundColor: '#0f172a' }} value="Alimentação">{t('categories.food')}</option>
                                    <option style={{ backgroundColor: '#0f172a' }} value="Transporte">{t('categories.transport')}</option>
                                    <option style={{ backgroundColor: '#0f172a' }} value="Material de Escritório">{t('categories.office')}</option>
                                    <option style={{ backgroundColor: '#0f172a' }} value="Reembolso">{t('categories.reimbursement')}</option>
                                    <option style={{ backgroundColor: '#0f172a' }} value="Outros">{t('categories.other')}</option>
                                </select>
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={labelStyle}>{t('form.description')}</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder={t('form.descriptionPlaceholder')}
                                    style={inputStyle}
                                />
                            </div>

                            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                <button
                                    type="submit"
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
                                    <Check size={18} />
                                    {t('confirmButton')}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* SEARCH */}
                <div style={{ ...glassCard, padding: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ color: '#94a3b8', position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            placeholder={t('searchPlaceholder')}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{ ...inputStyle, paddingLeft: '2.5rem' }}
                        />
                    </div>
                </div>

                {/* TABLE */}
                <div style={{ ...glassCard, overflow: 'hidden', padding: 0 }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
                                    <th style={{ ...tableHeaderStyle, paddingLeft: '2rem' }}>{t('table.description')}</th>
                                    <th style={tableHeaderStyle}>{t('table.requester')}</th>
                                    <th style={tableHeaderStyle}>{t('table.category')}</th>
                                    <th style={tableHeaderStyle}>{t('table.amount')}</th>
                                    <th style={tableHeaderStyle}>{t('table.date')}</th>
                                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>{t('table.status')}</th>
                                    {isAdmin && <th style={{ ...tableHeaderStyle, textAlign: 'right', paddingRight: '2rem' }}>{t('table.actions')}</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={isAdmin ? 7 : 6} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Carregando...</td></tr>
                                ) : filteredRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan={isAdmin ? 7 : 6} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                <AlertCircle size={48} style={{ opacity: 0.2 }} />
                                                <span>{t('empty')}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRequests.map((req, idx) => {
                                        const statusStyle = getStatusStyle(req.status);
                                        return (
                                            <tr key={req.id} style={{
                                                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                                                backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)'
                                            }}>
                                                <td style={{ padding: '1.2rem 1.2rem 1.2rem 2rem' }}>
                                                    <div style={{ fontWeight: '500', color: 'white', fontSize: '0.95rem' }}>{req.description}</div>
                                                </td>
                                                <td style={{ padding: '1.2rem' }}>
                                                    <div style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{req.user?.name || 'N/A'}</div>
                                                </td>
                                                <td style={{ padding: '1.2rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
                                                        <Tag size={14} />
                                                        {req.category}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1.2rem' }}>
                                                    <div style={{ fontFamily: 'monospace', fontSize: '0.95rem', color: '#10b981', fontWeight: 'bold' }}>
                                                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(req.amount)}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1.2rem' }}>
                                                    <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                        {new Date(req.date).toLocaleDateString('pt-AO')}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '1rem',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        textTransform: 'uppercase',
                                                        backgroundColor: statusStyle.bg,
                                                        color: statusStyle.text,
                                                        border: `1px solid ${statusStyle.border}`
                                                    }}>
                                                        {getStatusLabel(req.status)}
                                                    </span>
                                                </td>
                                                {isAdmin && (
                                                    <td style={{ padding: '1.2rem 2rem 1.2rem 1.2rem', textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                            {req.status === 'PENDING' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleAction(req.id, 'COMPLETED')}
                                                                        style={{
                                                                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                                                            color: '#10b981',
                                                                            border: '1px solid rgba(16, 185, 129, 0.2)',
                                                                            padding: '0.4rem 0.8rem',
                                                                            borderRadius: '0.5rem',
                                                                            cursor: 'pointer',
                                                                            fontSize: '0.8rem',
                                                                            fontWeight: '500',
                                                                            transition: 'all 0.2s'
                                                                        }}
                                                                        onMouseOver={(e) => {
                                                                            e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
                                                                        }}
                                                                        onMouseOut={(e) => {
                                                                            e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                                                                        }}
                                                                    >
                                                                        <Check size={14} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleAction(req.id, 'REJECTED')}
                                                                        style={{
                                                                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                                            color: '#ef4444',
                                                                            border: '1px solid rgba(239, 68, 68, 0.2)',
                                                                            padding: '0.4rem 0.8rem',
                                                                            borderRadius: '0.5rem',
                                                                            cursor: 'pointer',
                                                                            fontSize: '0.8rem',
                                                                            fontWeight: '500',
                                                                            transition: 'all 0.2s'
                                                                        }}
                                                                        onMouseOver={(e) => {
                                                                            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
                                                                        }}
                                                                        onMouseOut={(e) => {
                                                                            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                                                                        }}
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
