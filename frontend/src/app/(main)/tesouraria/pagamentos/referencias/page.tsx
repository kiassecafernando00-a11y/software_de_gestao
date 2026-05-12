'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    CreditCard,
    ArrowLeft,
    Building2,
    Hash,
    DollarSign,
    FileText,
    CheckCircle2,
    Wallet,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface BankAccount {
    id: string;
    name: string;
    balance: number;
    currency: string;
}

export default function ReferencePaymentPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [accounts, setAccounts] = useState<BankAccount[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        entityCode: '',
        reference: '',
        amount: '',
        description: 'Pagamento de Serviços / Estado',
        bankAccountId: ''
    });

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            const res = await fetch('/api/treasury/accounts');
            if (res.ok) {
                const data = await res.json();
                setAccounts(data);
                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, bankAccountId: data[0].id }));
                }
            }
        } catch (error) {
            toast.error('Erro ao carregar contas bancárias');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.entityCode || !formData.reference || !formData.amount || !formData.bankAccountId) {
            toast.error('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/treasury/payments/reference', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    amount: parseFloat(formData.amount)
                })
            });

            if (res.ok) {
                toast.success('Pagamento processado com sucesso!');
                router.push('/tesouraria');
            } else {
                const error = await res.json();
                toast.error(error.error || 'Erro ao processar pagamento');
            }
        } catch (error) {
            toast.error('Erro de comunicação com o servidor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '2rem', minHeight: '100vh', background: '#020617' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '3rem' }}>
                <button
                    onClick={() => router.back()}
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', color: '#94a3b8', padding: '0.6rem', borderRadius: '12px', cursor: 'pointer' }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '900', color: 'white', margin: 0 }}>Pagamento por Referência</h1>
                    <p style={{ color: '#64748b', margin: 0 }}>Liquidação de faturas via ENTIDADE e REFERÊNCIA (ATM/Multicaixa)</p>
                </div>
            </div>

            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <form onSubmit={handleSubmit} style={{
                    background: 'rgba(30, 41, 59, 0.3)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '32px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    padding: '2.5rem',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)'
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                        {/* Entity */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Entidade</label>
                            <div style={{ position: 'relative' }}>
                                <Building2 size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#38bdf8' }} />
                                <input
                                    type="text"
                                    placeholder="Ex: 00123"
                                    value={formData.entityCode}
                                    onChange={e => setFormData({ ...formData, entityCode: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.8rem 1rem 0.8rem 3rem', color: 'white', outline: 'none' }}
                                />
                            </div>
                        </div>

                        {/* Reference */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Referência</label>
                            <div style={{ position: 'relative' }}>
                                <Hash size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#38bdf8' }} />
                                <input
                                    type="text"
                                    placeholder="Ex: 123 456 789"
                                    value={formData.reference}
                                    onChange={e => setFormData({ ...formData, reference: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.8rem 1rem 0.8rem 3rem', color: 'white', outline: 'none' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                        {/* Amount */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Valor (AOA)</label>
                            <div style={{ position: 'relative' }}>
                                <DollarSign size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={formData.amount}
                                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.8rem 1rem 0.8rem 3rem', color: 'white', outline: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}
                                />
                            </div>
                        </div>

                        {/* Bank Account */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Conta de Origem</label>
                            <div style={{ position: 'relative' }}>
                                <Wallet size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#f59e0b' }} />
                                <select
                                    value={formData.bankAccountId}
                                    onChange={e => setFormData({ ...formData, bankAccountId: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.8rem 1rem 0.8rem 3rem', color: 'white', outline: 'none', appearance: 'none' }}
                                >
                                    {accounts.map(acc => (
                                        <option key={acc.id} value={acc.id} style={{ background: '#0f172a' }}>
                                            {acc.name} - Saldo: {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(acc.balance)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '2.5rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px' }}>Descrição do Pagamento</label>
                        <div style={{ position: 'relative' }}>
                            <FileText size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: '#94a3b8' }} />
                            <textarea
                                rows={3}
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.8rem 1rem 0.8rem 3rem', color: 'white', outline: 'none', resize: 'none' }}
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        disabled={loading}
                        style={{
                            width: '100%',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
                            color: 'white',
                            border: 'none',
                            padding: '1.2rem',
                            borderRadius: '16px',
                            fontWeight: '800',
                            fontSize: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.8rem',
                            cursor: loading ? 'wait' : 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)'
                        }}
                        onMouseOver={(e) => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                        onMouseOut={(e) => { if (!loading) e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                        {loading ? (
                            <Loader2 size={24} className="animate-spin" />
                        ) : (
                            <>
                                <CheckCircle2 size={24} />
                                Confirmar e Processar Pagamento
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
