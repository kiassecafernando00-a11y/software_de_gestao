'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Activity, ArrowUpRight, ArrowDownLeft, ShieldCheck,
    Calendar, CheckCircle2, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable,
    StatusBadge, KPIItem
} from '@/components/ui/ERPPageWrapper';

export default function ReconcileTransactionsPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<'PENDING' | 'RECONCILED' | 'ALL'>('PENDING');

    useEffect(() => {
        fetchInitialData();
        fetchTransactions();
    }, [status]);

    const fetchInitialData = async () => {
        try {
            const res = await fetch('/api/treasury/accounts');
            if (res.ok) setAccounts(await res.json());
        } catch (error) { }
    };

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/treasury/transactions?status=${status}`);
            if (res.ok) setTransactions(await res.json());
        } catch (error) {
            toast.error('Erro ao carregar movimentos.');
        } finally {
            setLoading(false);
        }
    };

    const handleReconcile = async (transactionId: string, accId: string) => {
        if (!accId) return;
        try {
            const res = await fetch('/api/treasury/transactions', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ transactionId, bankAccountId: accId, isReconciled: true })
            });
            if (res.ok) {
                toast.success('Transação reconciliada com sucesso!');
                fetchTransactions();
            } else {
                toast.error('Ocorreu um erro.');
            }
        } catch (error) {
            toast.error('Erro ao conciliar movimento.');
        }
    };

    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
    const efficiency = transactions.length > 0 ? ((transactions.filter(t => t.isReconciled).length / transactions.length) * 100).toFixed(1) : '0.0';

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Activity}
                title="Conciliação de Movimentos"
                subtitle="Fluxo de Caixa e Auditoria de Tesouraria"
                breadcrumb={['Finanças', 'Tesouraria', 'Movimentos']}
                statusText="Real-Time Ledger"
                statusOk={true}
                onRefresh={fetchTransactions}
                loading={loading}
            />

            <FilterBar totalRecords={transactions.length} onSearchChange={() => { }}>
                <div className="flex items-center bg-white border border-[#C8D1D9] h-[30px] rounded-none shadow-sm overflow-hidden mr-4">
                    {([['PENDING', 'Pendentes'], ['RECONCILED', 'Auditados'], ['ALL', 'Todos']] as const).map(([val, label]) => (
                        <button
                            key={val}
                            onClick={() => setStatus(val)}
                            className={`px-3 py-1 font-black text-[9px] uppercase tracking-widest transition-colors h-full border-r border-[#C8D1D9] last:border-r-0 ${status === val ? 'bg-[#003366] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1400px] mx-auto space-y-3">

                    {/* KPI Dashboard */}
                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-1 md:grid-cols-3 divide-x divide-[#C8D1D9] shadow-sm mb-4">
                        <KPIItem
                            label="Total Entradas"
                            value={formatCurrency(totalIncome)}
                            trend="up"
                            trendValue="Rendimentos"
                        />
                        <KPIItem
                            label="Total Saídas"
                            value={formatCurrency(totalExpense)}
                            trend="down"
                            trendValue="Despesas"
                        />
                        <KPIItem
                            label="Eficiência de Conciliação"
                            value={`${efficiency}%`}
                            highlight
                        />
                    </div>

                    {/* Table Area */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                        <ERPTable
                            headers={['Temporalidade / REF', 'Descritivo', 'Fluxo', 'Estado / Alocação']}
                            loading={loading}
                        >
                            {transactions.map((t, i) => (
                                <tr key={t.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                    <td className="px-3 py-3 border-r border-slate-100 items-center justify-center">
                                        <div className="flex flex-col items-start gap-1">
                                            <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px] uppercase">
                                                <Calendar size={13} className="text-[#003366]" />
                                                {new Date(t.date).toLocaleDateString()}
                                            </div>
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                #{t.id.slice(-8)}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100">
                                        <div className="font-bold text-[#003366] text-xs uppercase mb-1">{t.description || 'Movimento Geral de Tesouraria'}</div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 border border-slate-200 bg-slate-50 text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.paymentMethod}</span>
                                            <span className="px-2 py-0.5 border border-slate-200 bg-slate-50 text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.category?.replace('_', ' ')}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        <div className={`text-base font-black tracking-tight font-mono ${t.type === 'INCOME' ? 'text-emerald-700' : 'text-red-700'}`}>
                                            {t.type === 'INCOME' ? '+' : '-'} {formatCurrency(t.amount)}
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        {t.isReconciled ? (
                                            <div className="flex items-center justify-end gap-2">
                                                <div className="text-right">
                                                    <div className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Auditado & Conciliado</div>
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase">{t.bankAccount?.name || 'PADRÃO'}</div>
                                                </div>
                                                <CheckCircle2 size={24} className="text-emerald-500" />
                                            </div>
                                        ) : (
                                            <select
                                                onChange={(e) => handleReconcile(t.id, e.target.value)}
                                                className="bg-white border border-[#C8D1D9] text-[#003366] rounded-none px-3 py-1.5 text-[9px] font-black uppercase tracking-widest focus:outline-none focus:border-[#003366] hover:bg-slate-50 transition-colors"
                                            >
                                                <option value="">ALOCAR CONTA &raquo;</option>
                                                {accounts.map(a => <option key={a.id} value={a.id}>{a.name.toUpperCase()}</option>)}
                                            </select>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {!loading && transactions.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center text-slate-400 font-black uppercase text-[10px]">
                                        Vazio Transacional
                                    </td>
                                </tr>
                            )}
                        </ERPTable>
                    </div>
                </div>
            </div>
        </div>
    );
}
