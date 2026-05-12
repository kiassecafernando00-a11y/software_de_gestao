'use client';

import { useState, useEffect } from 'react';
import {
    TrendingUp, TrendingDown, Wallet, Plus,
    ArrowUpRight, ArrowDownLeft, Calendar, DollarSign, RefreshCw, Trash2,
    Activity, Receipt, CreditCard, CheckCircle,
    Loader2, X
} from 'lucide-react';
import { useFormatter } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput } from '@/components/ui/ERPPageWrapper';

interface Transaction {
    id: string; date: string; description: string; category: string;
    amount: number; type: 'INCOME' | 'EXPENSE'; status: string;
    origin: string; paymentMethod: string;
}
interface Expense {
    id: string; description: string; amount: number; paidAmount: number;
    dueDate: string | null; status: string; supplier: string | null; category: string | null;
}
interface Invoice {
    id: number; invoiceNo: string; client?: { name: string }; customerName?: string;
    total: number; paidAmount: number; dueDate: string | null; date: string; status: string;
}

const fmtAOA = (v: number, fmt: any) => fmt.number(v, { style: 'currency', currency: 'AOA' });

export default function FinanceiroOperacoesPage() {
    const router = useRouter();
    const format = useFormatter();

    const [viewMode, setViewMode] = useState<'TRANSACTIONS' | 'PAYABLES' | 'RECEIVABLES'>('TRANSACTIONS');
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [receivables, setReceivables] = useState<Invoice[]>([]);
    const [stats, setStats] = useState({ income: 0, expense: 0, balance: 0 });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState<{ type: 'PAY_EXPENSE' | 'RECEIVE_INVOICE'; item: any } | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');

    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });
    const [dateMode, setDateMode] = useState<'TODAY' | 'YESTERDAY' | 'THIS_MONTH' | 'LAST_MONTH' | 'CUSTOM'>('THIS_MONTH');

    const [formData, setFormData] = useState({
        type: 'INCOME', category: 'Vendas', amount: '', description: '',
        date: new Date().toISOString().split('T')[0], paymentMethod: 'CASH', status: 'COMPLETED',
        dueDate: '', supplier: ''
    });
    const [paymentForm, setPaymentForm] = useState({
        amount: '', date: new Date().toISOString().split('T')[0], method: 'CASH'
    });

    useEffect(() => { fetchData(); }, [dateRange]);

    async function fetchData() {
        setLoading(true);
        try {
            const params = new URLSearchParams({ startDate: dateRange.start, endDate: dateRange.end });
            const [resTrans, resExp, resInv] = await Promise.all([
                fetch(`/api/financeiro?${params}`),
                fetch('/api/expenses?status=OPEN,PARTIAL'),
                fetch('/api/invoices?status=DRAFT,PENDING,PARTIAL')
            ]);
            const dataTrans = await resTrans.json();
            if (dataTrans.transactions) setTransactions(dataTrans.transactions);
            setStats({ income: dataTrans.summary?.income || 0, expense: dataTrans.summary?.expense || 0, balance: dataTrans.summary?.balance || 0 });
            if (resExp.ok) setExpenses(await resExp.json());
            if (resInv.ok) setReceivables(await resInv.json());
        } catch { toast.error('Erro ao carregar dados financeiros'); }
        finally { setLoading(false); }
    }

    function setQuickDate(mode: typeof dateMode) {
        setDateMode(mode);
        const today = new Date();
        const start = new Date(today), end = new Date(today);
        if (mode === 'YESTERDAY') { start.setDate(today.getDate() - 1); end.setDate(today.getDate() - 1); }
        else if (mode === 'THIS_MONTH') { start.setDate(1); }
        else if (mode === 'LAST_MONTH') { start.setMonth(start.getMonth() - 1); start.setDate(1); end.setDate(0); }
        setDateRange({ start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const isFutureExpense = formData.type === 'EXPENSE' && (formData.status === 'PENDING' || formData.dueDate);
            if (isFutureExpense) {
                const res = await fetch('/api/expenses', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description: formData.description, amount: formData.amount, dueDate: formData.dueDate || formData.date, status: 'OPEN', supplier: formData.supplier, category: formData.category })
                });
                if (res.ok) toast.success('Despesa provisionada!');
                else throw new Error();
            } else {
                const res = await fetch('/api/financeiro', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
                });
                if (res.ok) toast.success('Transação registada!');
                else throw new Error();
            }
            setShowModal(false);
            fetchData();
            setFormData({ type: 'INCOME', category: 'Vendas', amount: '', description: '', date: new Date().toISOString().split('T')[0], paymentMethod: 'CASH', status: 'COMPLETED', dueDate: '', supplier: '' });
        } catch { toast.error('Erro ao processar operação'); }
        finally { setSubmitting(false); }
    }

    async function handleProcessPayment(e: React.FormEvent) {
        e.preventDefault();
        if (!showPaymentModal) return;
        const endpoint = showPaymentModal.type === 'PAY_EXPENSE'
            ? `/api/expenses/${showPaymentModal.item.id}/pay`
            : `/api/invoices/${showPaymentModal.item.id}/pay`;
        try {
            const res = await fetch(endpoint, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: paymentForm.amount, date: paymentForm.date, paymentMethod: paymentForm.method })
            });
            if (res.ok) { setShowPaymentModal(null); setPaymentForm({ amount: '', date: new Date().toISOString().split('T')[0], method: 'CASH' }); fetchData(); toast.success('Liquidação concluída!'); }
            else { const err = await res.json(); toast.error('Erro: ' + err.error); }
        } catch { console.error('payment error'); }
    }

    async function handleDeleteExpense(id: string) {
        if (!window.confirm('Eliminar esta pendência permanentemente?')) return;
        const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
        if (res.ok) { toast.success('Removido'); fetchData(); }
    }

    const filteredTx = transactions.filter(t =>
        (t.description.toLowerCase().includes(searchTerm.toLowerCase()) || t.category.toLowerCase().includes(searchTerm.toLowerCase()))
        && (filterType === 'ALL' || t.type === filterType)
    );

    const TABS = [
        { id: 'TRANSACTIONS', label: 'Transações', icon: Activity },
        { id: 'PAYABLES', label: 'Contas a Pagar', icon: ArrowDownLeft },
        { id: 'RECEIVABLES', label: 'Contas a Receber', icon: ArrowUpRight },
    ] as const;

    const DATE_MODES = [
        { id: 'TODAY', l: 'Hoje' }, { id: 'YESTERDAY', l: 'Ontem' },
        { id: 'THIS_MONTH', l: 'Este Mês' }, { id: 'LAST_MONTH', l: 'Mês Passado' }
    ] as const;

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Wallet}
                title="Painel Operacional Financeiro"
                subtitle="Tesouraria — Gestão de transações, contas a pagar e contas a receber"
                breadcrumb={['Sistema', 'Financeiro', 'Operações']}
                onRefresh={fetchData}
                loading={loading}
            />

            {/* KPI Strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                {[
                    { label: 'Entradas (Período)', value: stats.income, icon: TrendingUp, cls: 'text-emerald-700' },
                    { label: 'Saídas (Período)', value: stats.expense, icon: TrendingDown, cls: 'text-red-600' },
                    { label: 'Saldo Líquido', value: stats.balance, icon: Wallet, cls: stats.balance >= 0 ? 'text-[#003366]' : 'text-red-600' },
                ].map((kpi, i) => (
                    <div key={i} className="p-3 flex items-center gap-3">
                        <div className={`p-2 border border-[#C8D1D9] bg-slate-50`}>
                            <kpi.icon size={14} className={kpi.cls} />
                        </div>
                        <div>
                            <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">{kpi.label}</span>
                            <span className={`text-base font-black font-mono ${kpi.cls}`}>{fmtAOA(kpi.value, format)}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Date Range Filter */}
            <div className="flex items-center gap-0 border-b border-[#C8D1D9] bg-white shrink-0 px-3 py-2 overflow-x-auto">
                <div className="flex items-center gap-1 mr-3">
                    {DATE_MODES.map(opt => (
                        <button
                            key={opt.id}
                            onClick={() => setQuickDate(opt.id)}
                            className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border transition-colors whitespace-nowrap ${dateMode === opt.id
                                ? 'bg-[#003366] text-white border-[#003366]'
                                : 'bg-white text-slate-500 border-[#C8D1D9] hover:bg-slate-50'
                                }`}
                        >
                            {opt.l}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2 border-l border-[#C8D1D9] pl-3">
                    <Calendar size={11} className="text-slate-400" />
                    <input type="date" value={dateRange.start}
                        onChange={e => { setDateRange(p => ({ ...p, start: e.target.value })); setDateMode('CUSTOM'); }}
                        className="text-[10px] font-mono font-bold text-slate-600 bg-transparent outline-none border-b border-dashed border-[#C8D1D9] focus:border-[#003366]" />
                    <span className="text-[8px] font-black text-slate-400">ATÉ</span>
                    <input type="date" value={dateRange.end}
                        onChange={e => { setDateRange(p => ({ ...p, end: e.target.value })); setDateMode('CUSTOM'); }}
                        className="text-[10px] font-mono font-bold text-slate-600 bg-transparent outline-none border-b border-dashed border-[#C8D1D9] focus:border-[#003366]" />
                </div>
            </div>

            {/* Tab Bar + Search */}
            <div className="flex items-center border-b border-[#C8D1D9] bg-white shrink-0">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setViewMode(tab.id)}
                        className={`flex items-center gap-2 px-5 py-3 text-[9px] font-black uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${viewMode === tab.id
                            ? 'border-[#003366] text-[#003366] bg-slate-50'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <tab.icon size={12} />
                        {tab.label}
                    </button>
                ))}

                <div className="ml-auto flex items-center gap-2 px-3">
                    {viewMode === 'TRANSACTIONS' && (
                        <div className="flex items-center gap-1">
                            {(['ALL', 'INCOME', 'EXPENSE'] as const).map(f => (
                                <button key={f} onClick={() => setFilterType(f)}
                                    className={`px-2 py-1 text-[8px] font-black uppercase tracking-widest border transition-colors ${filterType === f ? 'bg-[#003366] text-white border-[#003366]' : 'bg-white text-slate-500 border-[#C8D1D9] hover:bg-slate-50'}`}>
                                    {f === 'ALL' ? 'Todos' : f === 'INCOME' ? 'Entradas' : 'Saídas'}
                                </button>
                            ))}
                        </div>
                    )}
                    <ActionButton
                        icon={Plus}
                        label={viewMode === 'RECEIVABLES' ? 'Nova Recebível' : 'Nova Transação'}
                        variant="primary"
                        onClick={() => setShowModal(true)}
                    />
                </div>
            </div>

            {/* FilterBar for Search (only for TRANSACTIONS) */}
            {viewMode === 'TRANSACTIONS' && (
                <FilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Pesquisar por descrição ou categoria..."
                    totalRecords={filteredTx.length}
                />
            )}

            {/* Data Table */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#f0f2f5] border-b border-[#C8D1D9] sticky top-0 z-10">
                        <tr>
                            {viewMode === 'TRANSACTIONS' ? (
                                <>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-28">Data</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest">Descrição</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-32">Categoria</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-right w-40">Montante</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-center w-24">Tipo</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-center w-24">Estado</th>
                                </>
                            ) : (
                                <>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-32">Vencimento</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest">{viewMode === 'PAYABLES' ? 'Despesa / Credor' : 'Factura / Cliente'}</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-right w-36">Valor Total</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-right w-36">Pendente</th>
                                    <th className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest text-right w-40">Acções</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8ecf0]">
                        {loading ? (
                            <tr><td colSpan={6} className="py-24 text-center">
                                <Loader2 size={24} className="animate-spin text-[#003366]/30 mx-auto" />
                            </td></tr>
                        ) : viewMode === 'TRANSACTIONS' ? (
                            filteredTx.length === 0 ? (
                                <tr><td colSpan={6} className="py-20 text-center">
                                    <Activity size={32} className="mx-auto text-slate-200 mb-3" />
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nenhuma transação no período</p>
                                </td></tr>
                            ) : filteredTx.map(tx => (
                                <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-4 py-2.5 font-mono text-[10px] text-slate-500">
                                        {format.dateTime(new Date(tx.date), { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">{tx.description}</span>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span className="text-[8px] font-black text-slate-500 bg-slate-100 border border-[#C8D1D9] px-2 py-0.5 uppercase tracking-widest">{tx.category}</span>
                                    </td>
                                    <td className={`px-4 py-2.5 text-right font-mono text-xs font-black ${tx.type === 'INCOME' ? 'text-emerald-700' : 'text-red-600'}`}>
                                        {tx.type === 'INCOME' ? '+' : '−'}{fmtAOA(tx.amount, format)}
                                    </td>
                                    <td className="px-4 py-2.5 text-center">
                                        <span className={`inline-flex items-center gap-1 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border ${tx.type === 'INCOME'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-red-50 text-red-600 border-red-200'
                                            }`}>
                                            {tx.type === 'INCOME' ? <ArrowUpRight size={8} /> : <ArrowDownLeft size={8} />}
                                            {tx.type === 'INCOME' ? 'Crédito' : 'Débito'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2.5 text-center">
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{tx.status}</span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            (viewMode === 'PAYABLES' ? expenses : receivables).length === 0 ? (
                                <tr><td colSpan={5} className="py-20 text-center">
                                    <Receipt size={32} className="mx-auto text-slate-200 mb-3" />
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nenhum registo pendente</p>
                                </td></tr>
                            ) : (viewMode === 'PAYABLES' ? expenses : receivables).map((item: any) => {
                                const isExp = viewMode === 'PAYABLES';
                                const total = item.amount || item.total || 0;
                                const remaining = total - (item.paidAmount || 0);
                                const isOverdue = item.dueDate && new Date(item.dueDate) < new Date();
                                return (
                                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="px-4 py-2.5">
                                            <span className={`font-mono text-[10px] font-bold ${isOverdue && remaining > 0 ? 'text-red-600' : 'text-slate-500'}`}>
                                                {item.dueDate ? format.dateTime(new Date(item.dueDate), { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}
                                            </span>
                                            {isOverdue && remaining > 0 && (
                                                <span className="block text-[7px] font-black text-red-600 uppercase tracking-widest">Vencido</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">
                                                    {item.description || item.invoiceNo}
                                                </span>
                                                <span className="text-[9px] text-slate-400">
                                                    {item.supplier || item.client?.name || item.customerName || 'Consumidor Final'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-mono text-xs font-black text-slate-700">
                                            {fmtAOA(total, format)}
                                        </td>
                                        <td className={`px-4 py-2.5 text-right font-mono text-xs font-black ${remaining > 0 ? (isExp ? 'text-red-600' : 'text-amber-600') : 'text-emerald-700'}`}>
                                            {fmtAOA(remaining, format)}
                                        </td>
                                        <td className="px-4 py-2.5 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {remaining > 0 ? (
                                                    <button
                                                        onClick={() => { setPaymentForm({ amount: remaining.toString(), date: new Date().toISOString().split('T')[0], method: 'CASH' }); setShowPaymentModal({ type: isExp ? 'PAY_EXPENSE' : 'RECEIVE_INVOICE', item }); }}
                                                        className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest text-white transition-colors ${isExp ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-700 hover:bg-emerald-800'}`}
                                                    >
                                                        {isExp ? 'Liquidar' : 'Receber'}
                                                    </button>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-[8px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 uppercase tracking-widest">
                                                        <CheckCircle size={8} /> Concluído
                                                    </span>
                                                )}
                                                {isExp && (
                                                    <button onClick={() => handleDeleteExpense(item.id.toString())}
                                                        className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors">
                                                        <Trash2 size={11} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* ─── Modal: Add Transaction / Expense ──────────────────────── */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-lg shadow-2xl">
                        <div className={`flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] ${formData.type === 'INCOME' ? 'bg-emerald-700' : 'bg-red-700'}`}>
                            <div className="flex items-center gap-2">
                                {formData.type === 'INCOME' ? <ArrowUpRight size={14} className="text-white" /> : <ArrowDownLeft size={14} className="text-white" />}
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">
                                    {formData.type === 'INCOME' ? 'Novo Crédito / Entrada' : 'Nova Despesa / Saída'}
                                </span>
                            </div>
                            <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            {/* Type Selector */}
                            <div className="grid grid-cols-2 gap-2">
                                {([
                                    { v: 'INCOME', icon: ArrowUpRight, label: 'Entrada / Crédito' },
                                    { v: 'EXPENSE', icon: ArrowDownLeft, label: 'Saída / Despesa' }
                                ] as const).map(opt => (
                                    <button key={opt.v} type="button"
                                        onClick={() => setFormData(f => ({ ...f, type: opt.v }))}
                                        className={`py-2 text-[9px] font-black uppercase tracking-widest border flex items-center justify-center gap-1.5 transition-colors ${formData.type === opt.v
                                            ? opt.v === 'INCOME' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-red-700 text-white border-red-700'
                                            : 'border-[#C8D1D9] text-slate-500 hover:bg-slate-50'
                                            }`}>
                                        <opt.icon size={11} /> {opt.label}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Data da Operação">
                                    <ERPInput type="date" value={formData.date} onChange={e => setFormData(f => ({ ...f, date: e.target.value }))} />
                                </FormField>
                                <FormField label="Estado de Liquidez">
                                    <select value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}
                                        className="w-full h-8 border border-[#C8D1D9] bg-white text-[9px] font-black text-slate-700 px-2 focus:outline-none focus:border-[#003366] rounded-none appearance-none uppercase tracking-widest">
                                        <option value="COMPLETED">Concluído (Imediato)</option>
                                        <option value="PENDING">Pendente (Provisionado)</option>
                                    </select>
                                </FormField>
                            </div>

                            <FormField label="Descrição Transaccional *">
                                <ERPInput required placeholder="Ex: Pagamento Renda Escritório..." value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} />
                            </FormField>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Montante (AOA) *">
                                    <div className="relative">
                                        <DollarSign size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <ERPInput required type="number" step="0.01" placeholder="0.00" value={formData.amount} onChange={e => setFormData(f => ({ ...f, amount: e.target.value }))} className="pl-8 font-mono text-right font-black" />
                                    </div>
                                </FormField>
                                <FormField label="Categoria">
                                    <select value={formData.category} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}
                                        className="w-full h-8 border border-[#C8D1D9] bg-white text-[9px] font-black text-slate-700 px-2 focus:outline-none focus:border-[#003366] rounded-none appearance-none uppercase tracking-widest">
                                        <option value="Vendas">Vendas / Serviços</option>
                                        <option value="Despesas Gerais">Despesas Gerais</option>
                                        <option value="Salários">Salários / RH</option>
                                        <option value="Investimentos">Investimentos</option>
                                        <option value="Outros">Outros</option>
                                    </select>
                                </FormField>
                            </div>

                            {formData.type === 'EXPENSE' && formData.status === 'PENDING' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField label="Data de Vencimento">
                                        <ERPInput type="date" value={formData.dueDate} onChange={e => setFormData(f => ({ ...f, dueDate: e.target.value }))} />
                                    </FormField>
                                    <FormField label="Fornecedor / Credor">
                                        <ERPInput placeholder="Nome do credor..." value={formData.supplier} onChange={e => setFormData(f => ({ ...f, supplier: e.target.value }))} />
                                    </FormField>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting}
                                    className={`px-6 py-2 text-[9px] font-black uppercase tracking-widest text-white disabled:opacity-50 transition-colors ${formData.type === 'INCOME' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-red-700 hover:bg-red-800'}`}>
                                    {submitting ? <span className="flex items-center gap-1"><Loader2 size={10} className="animate-spin" /> A processar...</span> : 'Efectuar Registo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─── Modal: Process Payment ─────────────────────────────────── */}
            {showPaymentModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-sm shadow-2xl">
                        <div className={`flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] ${showPaymentModal.type === 'PAY_EXPENSE' ? 'bg-red-700' : 'bg-emerald-700'}`}>
                            <div className="flex items-center gap-2">
                                <CreditCard size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Processar Liquidação</span>
                            </div>
                            <button onClick={() => setShowPaymentModal(null)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleProcessPayment} className="p-5 space-y-4">
                            <div className="p-3 bg-slate-50 border border-[#C8D1D9] text-[9px] font-bold text-slate-600">
                                {showPaymentModal.item.description || showPaymentModal.item.invoiceNo}
                            </div>
                            <FormField label="Valor a Liquidar (AOA) *">
                                <div className="relative">
                                    <DollarSign size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <ERPInput required type="number" step="0.01" value={paymentForm.amount} onChange={e => setPaymentForm(p => ({ ...p, amount: e.target.value }))} className="pl-8 font-mono text-right text-base font-black" />
                                </div>
                            </FormField>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Data">
                                    <ERPInput type="date" value={paymentForm.date} onChange={e => setPaymentForm(p => ({ ...p, date: e.target.value }))} />
                                </FormField>
                                <FormField label="Canal de Pagamento">
                                    <select value={paymentForm.method} onChange={e => setPaymentForm(p => ({ ...p, method: e.target.value }))}
                                        className="w-full h-8 border border-[#C8D1D9] bg-white text-[9px] font-black text-slate-700 px-2 focus:outline-none focus:border-[#003366] rounded-none appearance-none uppercase tracking-widest">
                                        <option value="CASH">Numerário</option>
                                        <option value="BANK_TRANSFER">Transferência</option>
                                        <option value="TPA">POS / TPA</option>
                                    </select>
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => setShowPaymentModal(null)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit"
                                    className={`px-6 py-2 text-[9px] font-black uppercase tracking-widest text-white transition-colors ${showPaymentModal.type === 'PAY_EXPENSE' ? 'bg-red-700 hover:bg-red-800' : 'bg-emerald-700 hover:bg-emerald-800'}`}>
                                    Confirmar Liquidação
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
