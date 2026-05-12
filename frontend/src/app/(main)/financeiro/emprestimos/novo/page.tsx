'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Banknote, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function NewLoanPage() {
    const t = useTranslations('loans.new');
    const tActions = useTranslations('loans.actions');
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form State
    const [form, setForm] = useState({
        amount: '',
        interest: '0',
        borrowerType: 'CLIENT', // CLIENT, EMPLOYEE, or OTHER
        borrowerId: '',
        borrowerName: '', // For OTHER type
        deductFromCash: true,
        date: new Date().toISOString().split('T')[0],
        dueDate: '',
        notes: '',
        monthlyPayment: '',
        installmentsCount: '1'
    });

    // Lists for selectors
    const [clients, setClients] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);

    useEffect(() => {
        fetchSelectors();
    }, []);

    const fetchSelectors = async () => {
        try {
            const [clientsRes, usersRes] = await Promise.all([
                fetch('/api/clients'),
                fetch('/api/hr/employees')
            ]);

            if (clientsRes.ok) {
                const data = await clientsRes.json();
                setClients(Array.isArray(data) ? data : []);
            }

            if (usersRes.ok) {
                const data = await usersRes.json();
                setEmployees(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Error fetching selectors', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        if (form.borrowerType !== 'OTHER' && !form.borrowerId) {
            toast.error(t('placeholders.select'));
            setLoading(false);
            return;
        }
        if (form.borrowerType === 'OTHER' && !form.borrowerName) {
            toast.error('Digite o nome do beneficiário');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/loans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: parseFloat(form.amount),
                    interest: parseFloat(form.interest || '0'),
                    borrowerType: form.borrowerType,
                    borrowerId: form.borrowerType === 'OTHER' ? undefined : form.borrowerId,
                    borrowerName: form.borrowerType === 'OTHER' ? form.borrowerName : undefined,
                    deductFromCash: form.deductFromCash,
                    date: form.date,
                    dueDate: form.dueDate || undefined,
                    notes: form.notes,
                    monthlyPayment: parseFloat(form.monthlyPayment || '0'),
                    installmentsCount: parseInt(form.installmentsCount || '1')
                })
            });

            if (res.ok) {
                toast.success('Empréstimo registado com sucesso!');
                router.push('/financeiro/emprestimos');
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao criar empréstimo');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setLoading(false);
        }
    };

    // Glass Card Style (matching Employees page)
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

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#020617',
            backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 50%)',
            color: 'white',
            fontFamily: 'system-ui, sans-serif',
            padding: '2rem'
        }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <Link href="/financeiro/emprestimos" style={{ textDecoration: 'none' }}>
                        <button style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            color: '#cbd5e1',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            padding: '0.7rem 1.2rem',
                            borderRadius: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            fontWeight: '500',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s'
                        }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.color = 'white';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                                e.currentTarget.style.color = '#cbd5e1';
                            }}
                        >
                            <ArrowLeft size={18} />
                            {tActions('back')}
                        </button>
                    </Link>
                    <div>
                        <h1 style={{
                            fontSize: '2.5rem',
                            fontWeight: '800',
                            textTransform: 'uppercase',
                            letterSpacing: '-0.02em',
                            margin: 0,
                            background: 'linear-gradient(to right, #fff, #94a3b8)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Novo Empréstimo
                        </h1>
                        <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1rem', fontWeight: '300' }}>
                            {t('details')}
                        </p>
                    </div>
                </div>

                {/* Form Card */}
                <div style={{ ...glassCard, padding: '2rem' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
                        {/* Type and Beneficiary Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>{t('type')}</label>
                                <select
                                    style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                                    value={form.borrowerType}
                                    onChange={e => setForm({ ...form, borrowerType: e.target.value, borrowerId: '', borrowerName: '' })}
                                >
                                    <option value="CLIENT" style={{ backgroundColor: '#0f172a' }}>{t('types.client')}</option>
                                    <option value="EMPLOYEE" style={{ backgroundColor: '#0f172a' }}>{t('types.employee')}</option>
                                    <option value="OTHER" style={{ backgroundColor: '#0f172a' }}>{t('types.other')}</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>{t('beneficiary')}</label>
                                {form.borrowerType === 'OTHER' ? (
                                    <input
                                        style={inputStyle}
                                        placeholder={t('placeholders.name')}
                                        value={form.borrowerName}
                                        onChange={e => setForm({ ...form, borrowerName: e.target.value })}
                                        required
                                    />
                                ) : (
                                    <select
                                        style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                                        value={form.borrowerId}
                                        onChange={e => setForm({ ...form, borrowerId: e.target.value })}
                                        required
                                    >
                                        <option value="" style={{ backgroundColor: '#0f172a' }}>{t('placeholders.select')}</option>
                                        {(form.borrowerType === 'CLIENT' ? clients : employees).map((item: any) => (
                                            <option key={item.id} value={item.id} style={{ backgroundColor: '#0f172a' }}>{item.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>

                        {/* Amount and Interest */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>{t('amount')}</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="any"
                                        value={form.amount}
                                        onChange={e => {
                                            const val = e.target.value;
                                            const count = parseInt(form.installmentsCount) || 1;
                                            setForm({
                                                ...form,
                                                amount: val,
                                                monthlyPayment: (parseFloat(val) / count).toFixed(2)
                                            });
                                        }}
                                        placeholder="0.00"
                                        style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '1.1rem', color: '#10b981', fontWeight: 'bold', paddingRight: '3rem' }}
                                    />
                                    <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem' }}>Kz</span>
                                </div>
                            </div>
                            <div>
                                <label style={labelStyle}>{t('interest')}</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={form.interest}
                                        onChange={e => setForm({ ...form, interest: e.target.value })}
                                        placeholder="0"
                                        style={{ ...inputStyle, paddingRight: '3rem' }}
                                    />
                                    <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '0.9rem' }}>%</span>
                                </div>
                            </div>
                        </div>

                        {/* Automatic Column Deduction Info */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>Número de Parcelas</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={form.installmentsCount}
                                    onChange={e => {
                                        const count = parseInt(e.target.value) || 1;
                                        const total = parseFloat(form.amount) || 0;
                                        setForm({
                                            ...form,
                                            installmentsCount: e.target.value,
                                            monthlyPayment: (total / count).toFixed(2)
                                        });
                                    }}
                                    style={inputStyle}
                                    placeholder="1"
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Valor da Parcela Mensal (Folha)</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={form.monthlyPayment}
                                        onChange={e => setForm({ ...form, monthlyPayment: e.target.value })}
                                        placeholder="0.00"
                                        style={{ ...inputStyle, paddingRight: '3rem', border: '1px solid rgba(59, 130, 246, 0.3)', backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                                    />
                                    <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#60a5fa', fontSize: '0.9rem' }}>Kz</span>
                                </div>
                                <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginTop: '0.3rem' }}>* Este valor será descontado automaticamente na folha.</span>
                            </div>
                        </div>

                        {/* Dates */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>{t('date')}</label>
                                <input
                                    type="date"
                                    value={form.date}
                                    onChange={e => setForm({ ...form, date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>{t('paymentStart')}</label>
                                <input
                                    type="date"
                                    value={form.dueDate}
                                    onChange={e => setForm({ ...form, dueDate: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>

                        {/* Notes */}
                        <div>
                            <label style={labelStyle}>{t('notes')}</label>
                            <input
                                value={form.notes}
                                onChange={e => setForm({ ...form, notes: e.target.value })}
                                style={inputStyle}
                                placeholder={t('placeholders.notes')}
                            />
                        </div>

                        {/* Deduct from Cash */}
                        <div style={{
                            backgroundColor: 'rgba(139, 92, 246, 0.1)',
                            border: '1px solid rgba(139, 92, 246, 0.2)',
                            borderRadius: '0.75rem',
                            padding: '1rem',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '1rem'
                        }}>
                            <input
                                type="checkbox"
                                id="deductCash"
                                checked={form.deductFromCash}
                                onChange={e => setForm({ ...form, deductFromCash: e.target.checked })}
                                style={{
                                    width: '20px',
                                    height: '20px',
                                    marginTop: '2px',
                                    cursor: 'pointer',
                                    accentColor: '#8b5cf6'
                                }}
                            />
                            <label htmlFor="deductCash" style={{ cursor: 'pointer', flex: 1 }}>
                                <span style={{
                                    display: 'block',
                                    fontSize: '0.95rem',
                                    fontWeight: 'bold',
                                    color: 'white',
                                    marginBottom: '0.3rem'
                                }}>
                                    {t('deductCash')}
                                </span>
                                <span style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    color: '#94a3b8',
                                    lineHeight: '1.5'
                                }}>
                                    {t('deductCashNote')}
                                </span>
                            </label>
                        </div>

                        {/* Action Buttons */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '1rem',
                            paddingTop: '1rem',
                            borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                        }}>
                            <Link href="/financeiro/emprestimos">
                                <button
                                    type="button"
                                    style={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                        color: '#cbd5e1',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        padding: '0.8rem 1.8rem',
                                        borderRadius: '0.75rem',
                                        cursor: 'pointer',
                                        fontWeight: '500',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                                    }}
                                >
                                    {tActions('cancel')}
                                </button>
                            </Link>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.8rem 2rem',
                                    borderRadius: '0.75rem',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '0.95rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)',
                                    transition: 'transform 0.2s',
                                    opacity: loading ? 0.7 : 1
                                }}
                                onMouseOver={(e) => {
                                    if (!loading) e.currentTarget.style.transform = 'translateY(-2px)';
                                }}
                                onMouseOut={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                }}
                            >
                                {loading ? (
                                    <>
                                        <div style={{
                                            width: '16px',
                                            height: '16px',
                                            border: '2px solid rgba(255,255,255,0.3)',
                                            borderTop: '2px solid white',
                                            borderRadius: '50%',
                                            animation: 'spin 0.8s linear infinite'
                                        }}></div>
                                        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                        Processando...
                                    </>
                                ) : (
                                    <>
                                        <Banknote size={18} />
                                        {tActions('confirm')}
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
