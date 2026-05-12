'use client';

import { useState, useEffect, Fragment } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
    Wallet,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    User,
    AlertCircle,
    TrendingUp,
    Minus,
    ChevronDown,
    ChevronUp,
    Printer,
    Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useTranslations, useFormatter } from 'next-intl';

interface Loan {
    id: string;
    amount: number;
    interest: number;
    total: number;
    paidAmount: number;
    status: string;
    date: string;
    dueDate?: string;
    borrowerName: string;
    borrowerType: string;
    notes?: string;
}

interface GroupedLoan {
    borrowerName: string;
    borrowerType: string;
    totalDebt: number;
    totalPaid: number;
    remainingDebt: number;
    loans: Loan[];
}

function StatCard({ title, value, subLabel, icon: Icon, gradient, subIcon: SubIcon }: any) {
    const format = useFormatter();
    return (
        <div style={{
            position: 'relative',
            padding: '1.5rem',
            borderRadius: '1.5rem',
            background: 'rgba(30, 41, 59, 0.4)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.05)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: 'auto',
            minHeight: '160px'
        }}>
            <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: gradient, opacity: 0.15, filter: 'blur(60px)', pointerEvents: 'none' }}></div>
            <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <span style={{ fontWeight: '600', fontSize: '0.95rem', color: '#94a3b8', letterSpacing: '0.025em' }}>{title}</span>
                    <div style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.025em', color: 'white', marginTop: '0.5rem' }}>
                        {format.number(value || 0, { style: 'currency', currency: 'AOA' })}
                    </div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: '1rem', background: gradient, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
                    <Icon size={24} color="white" />
                </div>
            </div>
            <div style={{ position: 'relative', zIndex: 10, marginTop: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 500, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.05)', width: 'fit-content', padding: '0.25rem 0.75rem', borderRadius: '1rem' }}>
                    <SubIcon size={14} />
                    <span>{subLabel}</span>
                </div>
            </div>
        </div>
    );
}

export default function LoansPage() {
    const t = useTranslations('loans');
    const format = useFormatter();
    const { data: session } = useSession();

    const [loans, setLoans] = useState<Loan[]>([]);
    const [groupedLoans, setGroupedLoans] = useState<GroupedLoan[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Expand State
    const [expandedUser, setExpandedUser] = useState<string | null>(null);

    // Delete Modal State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [loanToDelete, setLoanToDelete] = useState<string | null>(null);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedUserForPayment, setSelectedUserForPayment] = useState<GroupedLoan | null>(null);
    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        useCashDrawer: true,
        paymentMethod: 'CASH'
    });

    useEffect(() => {
        fetchLoans();
    }, []);

    useEffect(() => {
        // Group Loans Logic
        const groups: { [key: string]: GroupedLoan } = {};

        loans.forEach(loan => {
            if (!groups[loan.borrowerName]) {
                groups[loan.borrowerName] = {
                    borrowerName: loan.borrowerName,
                    borrowerType: loan.borrowerType,
                    totalDebt: 0,
                    totalPaid: 0,
                    remainingDebt: 0,
                    loans: []
                };
            }
            groups[loan.borrowerName].loans.push(loan);
            groups[loan.borrowerName].totalDebt += loan.total;
            groups[loan.borrowerName].totalPaid += loan.paidAmount;
            groups[loan.borrowerName].remainingDebt += (loan.total - loan.paidAmount);
        });

        // Convert to array and filter out fully paid ones IF irrelevant (optional, but requested to keep organized)
        // Let's Keep all but sort by remaining debt descending
        const groupArray = Object.values(groups).sort((a, b) => b.remainingDebt - a.remainingDebt);
        setGroupedLoans(groupArray);

    }, [loans]);

    const fetchLoans = async () => {
        try {
            const res = await fetch('/api/loans');
            if (res.ok) {
                const data = await res.json();
                setLoans(data);
            }
        } catch (error) {
            console.error('Failed to fetch loans');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteLoan = (id: string) => {
        setLoanToDelete(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async (refundMethod: 'CASH' | 'NONE') => {
        if (!loanToDelete) return;

        try {
            const res = await fetch(`/api/loans/${loanToDelete}?refundMethod=${refundMethod}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Empréstimo eliminado com sucesso');
                fetchLoans();
                setShowDeleteModal(false);
                setLoanToDelete(null);
            } else {
                toast.error('Erro ao eliminar empréstimo');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão');
        }
    };

    const handleRepay = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserForPayment) return;

        try {
            const res = await fetch('/api/loans/repay', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    beneficiary: selectedUserForPayment.borrowerName,
                    amount: parseFloat(paymentForm.amount),
                    date: paymentForm.date,
                    useCashDrawer: paymentForm.paymentMethod === 'CASH', // Legacy support
                    paymentMethod: paymentForm.paymentMethod
                })
            });

            if (res.ok) {
                const data = await res.json();
                const formattedPaid = format.number(data.totalPaid || 0, { style: 'currency', currency: 'AOA' });
                toast.success(`${t('received')}: ${formattedPaid}`);
                setShowPaymentModal(false);
                setPaymentForm({ amount: '', date: new Date().toISOString().split('T')[0], useCashDrawer: true, paymentMethod: 'CASH' });
                fetchLoans(); // Refresh data
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao processar pagamento');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    const filteredGroups = groupedLoans.filter(g =>
        g.borrowerName.toLowerCase().includes(search.toLowerCase())
    );

    const totalLoans = loans.reduce((acc, curr) => acc + curr.total, 0);
    const totalPaid = loans.reduce((acc, curr) => acc + curr.paidAmount, 0);
    const totalPending = totalLoans - totalPaid;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1600px', margin: '0 auto', padding: '1rem', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        {t('title')}
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>{t('subtitle')}</p>
                </div>
                <Link href="/financeiro/emprestimos/novo">
                    <Button style={{
                        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                        color: 'white',
                        height: '3rem',
                        padding: '0 1.5rem',
                        borderRadius: '0.75rem',
                        boxShadow: '0 4px 6px -1px rgba(124, 58, 237, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 'bold',
                        border: 'none',
                        transition: 'transform 0.2s',
                    }}>
                        <Plus size={20} /> {t('newLoan')}
                    </Button>
                </Link>
            </div>

            {/* STATUS CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <StatCard title={t('totalLent')} value={totalLoans} subLabel="Acumulado" icon={TrendingUp} subIcon={ArrowUpRight} gradient="linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)" />
                <StatCard title={t('received')} value={totalPaid} subLabel="Recuperado" icon={Wallet} subIcon={ArrowDownRight} gradient="linear-gradient(135deg, #fbbf24 0%, #f97316 100%)" />
                <StatCard title={t('pending')} value={totalPending} subLabel="Em falta" icon={AlertCircle} subIcon={Minus} gradient="linear-gradient(135deg, #f43f5e 0%, #db2777 100%)" />
            </div>

            {/* GROUPED LIST */}
            <Card className="border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
                <div className="p-4 border-b border-white/5 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <Input
                            placeholder={t('searchPlaceholder')}
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="bg-slate-950/50 border-white/10 pl-10 text-white placeholder:text-slate-600 focus:border-purple-500/50 transition-colors"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(2, 6, 23, 0.3)' }}>
                                <th style={{ textAlign: 'left', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.beneficiary')}</th>
                                <th style={{ textAlign: 'right', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.totalDebt')}</th>
                                <th style={{ textAlign: 'right', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.paidAmount')}</th>
                                <th style={{ textAlign: 'right', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.remaining')}</th>
                                <th style={{ textAlign: 'center', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.status')}</th>
                                <th style={{ textAlign: 'right', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('table.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading...</td></tr>
                            ) : filteredGroups.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-slate-500">No records found</td></tr>
                            ) : (
                                filteredGroups.map(group => (
                                    <Fragment key={group.borrowerName}>
                                        {/* Group Row */}
                                        <tr
                                            style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                                            className="hover:bg-white/5"
                                            onClick={() => setExpandedUser(expandedUser === group.borrowerName ? null : group.borrowerName)}
                                        >
                                            <td style={{ padding: '1rem', verticalAlign: 'middle' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                    <div style={{
                                                        width: '2.5rem',
                                                        height: '2.5rem',
                                                        borderRadius: '9999px',
                                                        backgroundColor: 'rgba(255,255,255,0.05)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#94a3b8',
                                                        flexShrink: 0
                                                    }}>
                                                        <User size={18} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 'bold', color: 'white', fontSize: '1rem' }}>{group.borrowerName}</div>
                                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{group.loans.length} Empréstimo(s)</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', verticalAlign: 'middle', fontWeight: '500', color: 'white', fontSize: '1rem' }}>
                                                {format.number(group.totalDebt, { style: 'currency', currency: 'AOA' })}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', verticalAlign: 'middle', color: '#34d399' }}>
                                                {format.number(group.totalPaid, { style: 'currency', currency: 'AOA' })}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', verticalAlign: 'middle', color: '#f59e0b', fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                {format.number(group.remainingDebt, { style: 'currency', currency: 'AOA' })}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'center', verticalAlign: 'middle' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    backgroundColor: group.remainingDebt <= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                    color: group.remainingDebt <= 0 ? '#34d399' : '#f87171'
                                                }}>
                                                    {group.remainingDebt <= 0 ? t('status.paid') : t('status.inDebt')}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', verticalAlign: 'middle' }} onClick={e => e.stopPropagation()}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                    {group.remainingDebt > 0 && (
                                                        <Button
                                                            size="sm"
                                                            onClick={(e) => { e.stopPropagation(); setSelectedUserForPayment(group); setShowPaymentModal(true); setPaymentForm(prev => ({ ...prev, amount: '' })); }}
                                                            style={{
                                                                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                                                color: '#34d399',
                                                                border: '1px solid rgba(16, 185, 129, 0.2)',
                                                                fontWeight: 'bold',
                                                                whiteSpace: 'nowrap',
                                                                backdropFilter: 'blur(4px)'
                                                            }}
                                                        >
                                                            {t('actions.repay')}
                                                        </Button>
                                                    )}
                                                    <Button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            window.open(`/reports/loans/statement?name=${encodeURIComponent(group.borrowerName)}&type=${group.borrowerType}`, '_blank');
                                                        }}
                                                        style={{
                                                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                                            color: '#60a5fa',
                                                            border: '1px solid rgba(59, 130, 246, 0.2)',
                                                            fontWeight: 'bold',
                                                            whiteSpace: 'nowrap',
                                                            backdropFilter: 'blur(4px)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            padding: '0.5rem 1rem'
                                                        }}
                                                        title="Imprimir Extrato"
                                                    >
                                                        <Printer size={18} /> EXTRATO
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => setExpandedUser(expandedUser === group.borrowerName ? null : group.borrowerName)}>
                                                        {expandedUser === group.borrowerName ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* Expanded Details Row */}
                                        {expandedUser === group.borrowerName && (
                                            <tr className="bg-slate-950/30">
                                                <td colSpan={6} className="p-0">
                                                    <div className="p-4 pl-16 border-b border-white/5 inset-shadow shadow-inner">
                                                        <h4 className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">{t('history', { name: group.borrowerName })}</h4>
                                                        <table className="w-full text-sm">
                                                            <thead>
                                                                <tr className="text-slate-500 border-b border-white/5">
                                                                    <th className="text-left py-2">{t('table.date')}</th>
                                                                    <th className="text-right py-2">{t('table.originalAmount')}</th>
                                                                    <th className="text-right py-2">{t('table.paidAmount')}</th>
                                                                    <th className="text-center py-2">{t('table.status')}</th>
                                                                    <th className="text-right py-2">{t('table.actions')}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {group.loans.map(loan => (
                                                                    <tr key={loan.id} className="border-b border-white/5 text-slate-300">
                                                                        <td className="py-2">{format.dateTime(new Date(loan.date))}</td>
                                                                        <td className="py-2 text-right">{format.number(loan.total, { style: 'currency', currency: 'AOA' })}</td>
                                                                        <td className="py-2 text-right text-emerald-500">{format.number(loan.paidAmount, { style: 'currency', currency: 'AOA' })}</td>
                                                                        <td className="py-2 text-center text-xs">
                                                                            <span className={loan.status === 'PAID' ? 'text-emerald-500' : 'text-amber-500'}>
                                                                                {loan.status === 'PAID' ? t('status.paid_status') : t('status.pending_status')}
                                                                            </span>
                                                                        </td>
                                                                        <td className="py-2 text-right">
                                                                            <Button
                                                                                size="sm"
                                                                                onClick={() => handleDeleteLoan(loan.id)}
                                                                                style={{
                                                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                                                    color: '#f87171',
                                                                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                                                                    width: '28px',
                                                                                    height: '28px',
                                                                                    padding: 0,
                                                                                    display: 'inline-flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center'
                                                                                }}
                                                                            >
                                                                                <Trash2 size={14} />
                                                                            </Button>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* REPAYMENT MODAL */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)'
                }}>
                    <Card style={{
                        width: '100%',
                        maxWidth: '28rem',
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        padding: '1.5rem',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ padding: '0.75rem', borderRadius: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171' }}>
                                <AlertCircle size={24} />
                            </div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white' }}>
                                {t('modals.deleteTitle') || 'Eliminar Empréstimo'}
                            </h2>
                        </div>

                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                            {t('modals.deleteMessage') || 'Como deseja tratar o valor deste empréstimo? Se foi um erro de saída de caixa, devolva ao caixa para corrigir o saldo.'}
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                            <Button
                                onClick={() => confirmDelete('CASH')}
                                style={{
                                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                    color: '#34d399',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                    height: 'auto',
                                    padding: '1rem',
                                    justifyContent: 'flex-start',
                                    textAlign: 'left'
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <span style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Wallet size={16} /> Devolver ao Caixa (Físico)
                                    </span>
                                    <span style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 'normal' }}>
                                        O valor será creditado no seu fecho de caixa atual.
                                    </span>
                                </div>
                            </Button>

                            <Button
                                onClick={() => confirmDelete('NONE')}
                                style={{
                                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                    color: '#f87171',
                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                    height: 'auto',
                                    padding: '1rem',
                                    justifyContent: 'flex-start',
                                    textAlign: 'left'
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <span style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Trash2 size={16} /> Apenas Eliminar
                                    </span>
                                    <span style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 'normal' }}>
                                        Apaga o registro sem afetar o caixa físico.
                                    </span>
                                </div>
                            </Button>

                            <Button
                                variant="ghost"
                                onClick={() => setShowDeleteModal(false)}
                                style={{ color: '#94a3b8', marginTop: '0.5rem' }}
                            >
                                {t('actions.cancel')}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* REPAYMENT MODAL */}
            {showPaymentModal && selectedUserForPayment && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)'
                }}>
                    <Card style={{
                        width: '100%',
                        maxWidth: '28rem',
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        padding: '1.5rem',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
                            {t('modals.repaymentTitle', { name: selectedUserForPayment.borrowerName })}
                        </h2>
                        <div style={{ backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                                <span>{t('modals.remainingDebt')}</span>
                                <span style={{ fontFamily: 'monospace', color: 'white', fontSize: '1.125rem' }}>
                                    {format.number(selectedUserForPayment.remainingDebt, { style: 'currency', currency: 'AOA' })}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleRepay} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem', display: 'block' }}>
                                    {t('modals.repayAmount')}
                                </label>
                                <Input
                                    type="number"
                                    required
                                    autoFocus
                                    max={selectedUserForPayment.remainingDebt}
                                    value={paymentForm.amount}
                                    onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                    style={{
                                        backgroundColor: 'rgba(0, 0, 0, 0.2)',
                                        borderColor: 'rgba(16, 185, 129, 0.5)',
                                        color: '#34d399',
                                        fontSize: '1.5rem',
                                        fontWeight: 'bold',
                                        height: '3.5rem',
                                        paddingLeft: '1rem',
                                        width: '100%'
                                    }}
                                    placeholder="0,00"
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem', display: 'block' }}>
                                        {t('modals.repayDate')}
                                    </label>
                                    <Input
                                        type="date"
                                        value={paymentForm.date}
                                        onChange={e => setPaymentForm({ ...paymentForm, date: e.target.value })}
                                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)', borderColor: 'rgba(255,255,255,0.1)', color: 'white', width: '100%' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem', display: 'block' }}>
                                        {t('modals.paymentMethod') || 'Método de Pagamento'}
                                    </label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: 'CASH', useCashDrawer: true })}
                                            style={{
                                                flex: 1,
                                                padding: '0.5rem',
                                                borderRadius: '0.375rem',
                                                border: paymentForm.paymentMethod === 'CASH' ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                                                background: paymentForm.paymentMethod === 'CASH' ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                                                color: paymentForm.paymentMethod === 'CASH' ? '#34d399' : '#94a3b8',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Caixa Físico
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: 'BANK_TRANSFER', useCashDrawer: false })}
                                            style={{
                                                flex: 1,
                                                padding: '0.5rem',
                                                borderRadius: '0.375rem',
                                                border: paymentForm.paymentMethod !== 'CASH' ? '1px solid #3b82f6' : '1px solid rgba(255,255,255,0.1)',
                                                background: paymentForm.paymentMethod !== 'CASH' ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                                                color: paymentForm.paymentMethod !== 'CASH' ? '#60a5fa' : '#94a3b8',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Transferência
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {paymentForm.useCashDrawer && (
                                <p style={{ fontSize: '0.75rem', color: '#64748b', backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: '0.5rem', borderRadius: '0.25rem' }}
                                    dangerouslySetInnerHTML={{ __html: t.raw('modals.cashDrawerNote').replace('<highlight>', '<span style="color: #34d399; font-weight: bold;">').replace('</highlight>', '</span>') }}
                                />
                            )}

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '1.5rem' }}>
                                <Button type="button" variant="ghost" onClick={() => setShowPaymentModal(false)} style={{ color: '#94a3b8' }}>{t('actions.cancel')}</Button>
                                <Button type="submit" style={{ backgroundColor: '#059669', color: 'white', padding: '0 1.5rem', fontWeight: 'bold', fontSize: '1.125rem', height: '3rem', border: 'none' }}>
                                    {t('actions.confirmPayment')}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )
            }
        </div >
    );
}
