'use client';

import { useState, useEffect } from 'react';
import {
    History, Search, Filter, RefreshCw, XCircle, AlertCircle, CheckCircle2,
    Calendar, User, Receipt, Loader2, Info
} from 'lucide-react';
import { toast } from 'sonner';
import { useFormatter } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput } from '@/components/ui/ERPPageWrapper';

interface Expense {
    id: string;
    description: string;
    amount: number;
    status: string;
    supplierName: string | null;
    category: string | null;
    createdAt: string;
}

const fmtAOA = (v: number, fmt: any) => fmt.number(v, { style: 'currency', currency: 'AOA' });

export default function ExpensesHistoryPage() {
    const router = useRouter();
    const format = useFormatter();

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Modal de Anulação
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/expenses?limit=100');
            const data = await res.json();
            if (Array.isArray(data)) {
                setExpenses(data.filter((e: Expense) => e.status !== 'CANCELLED'));
            } else if (data.expenses) {
                setExpenses(data.expenses.filter((e: Expense) => e.status !== 'CANCELLED'));
            }
        } catch (error) {
            toast.error('Erro ao carregar histórico de despesas');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelClick = (expense: Expense) => {
        setSelectedExpense(expense);
        setCancelReason('');
        setShowCancelModal(true);
    };

    const handleCancelConfirm = async () => {
        if (!selectedExpense) return;
        setCancellingId(selectedExpense.id);
        try {
            const res = await fetch(`/api/expenses/${selectedExpense.id}/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: cancelReason })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Erro ao cancelar despesa');

            toast.success('Despesa anulada e valor reintegrado com sucesso.');
            setShowCancelModal(false);
            fetchExpenses();
        } catch (error: any) {
            toast.error(error.message || 'Erro ao cancelar despesa');
        } finally {
            setCancellingId(null);
        }
    };

    const filteredExpenses = expenses.filter(exp =>
        exp.description.toLowerCase().includes(search.toLowerCase()) ||
        exp.supplierName?.toLowerCase().includes(search.toLowerCase()) ||
        exp.category?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={History}
                title="Histórico de Despesas"
                subtitle="Rastreio e anulação de fluxos de saída registados nos últimos 30 dias"
                breadcrumb={['Sistema', 'Despesas', 'Histórico']}
                onRefresh={fetchExpenses}
                loading={loading}
            />

            {/* Filter and Actions Bar */}
            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por descrição, fornecedor ou categoria..."
                totalRecords={filteredExpenses.length}
            />

            {/* Data Table */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#f0f2f5] border-b border-[#C8D1D9] sticky top-0 z-10">
                        <tr>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest w-40">Data do Registo</th>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest">Natureza da Despesa</th>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest w-48">Entidade / Credor</th>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest w-32">Categoria</th>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right w-40">Valor Líquido</th>
                            <th className="px-5 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest text-center w-32">Acções</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C8D1D9]/50 bg-white">
                        {loading ? (
                            <tr><td colSpan={6} className="py-24 text-center">
                                <Loader2 size={24} className="animate-spin text-[#003366]/40 mx-auto" />
                                <span className="block mt-2 text-[10px] uppercase font-black tracking-widest text-slate-400">A carregar registos...</span>
                            </td></tr>
                        ) : filteredExpenses.length === 0 ? (
                            <tr><td colSpan={6} className="py-24 text-center">
                                <Receipt size={32} className="mx-auto text-slate-300 mb-3" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nenhum registo de despesa encontrado</p>
                            </td></tr>
                        ) : filteredExpenses.map(expense => (
                            <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={12} className="text-slate-400" />
                                        <span className="font-mono text-[11px] font-bold text-slate-600">
                                            {format.dateTime(new Date(expense.createdAt), { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-5 py-3">
                                    <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">{expense.description}</span>
                                </td>
                                <td className="px-5 py-3 text-slate-600">
                                    <div className="flex items-center gap-2">
                                        <User size={12} className="text-slate-400" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">{expense.supplierName || 'N/A'}</span>
                                    </div>
                                </td>
                                <td className="px-5 py-3">
                                    <span className="px-2 py-0.5 bg-slate-100 border border-[#C8D1D9] text-[9px] font-black text-slate-500 uppercase tracking-widest inline-block whitespace-nowrap">
                                        {expense.category || 'Geral'}
                                    </span>
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <span className="font-mono text-xs font-black tracking-tight text-red-600">
                                        -{fmtAOA(expense.amount, format)}
                                    </span>
                                </td>
                                <td className="px-5 py-3 text-center">
                                    <button
                                        onClick={() => handleCancelClick(expense)}
                                        className="h-7 px-3 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 text-[9px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 mx-auto"
                                    >
                                        <XCircle size={10} /> Anular
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Info Bar */}
            <div className="shrink-0 p-3 bg-white border-t border-[#C8D1D9] flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-[#003366]">
                <Info size={12} /> Despesas anuladas terão o respectivo montante automaticamente reintegrado no Fundo de Maneio da empresa.
            </div>

            {/* Cancel Protocol Modal */}
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-lg shadow-2xl">
                        <div className="bg-red-700 px-5 py-4 border-b border-red-800 flex items-center gap-3">
                            <div className="p-1.5 bg-white/20">
                                <AlertCircle size={18} className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-xs font-black text-white uppercase tracking-widest leading-none">Protocolo de Anulação</h3>
                                <p className="text-[9px] font-bold text-red-200 mt-1 uppercase tracking-widest">Reversão de Fluxo de Saída</p>
                            </div>
                        </div>

                        <div className="p-5">
                            <div className="bg-slate-50 border border-[#C8D1D9] p-4 mb-5 space-y-3">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-b border-[#C8D1D9] pb-2">
                                    <span className="text-slate-500">Registo Citado</span>
                                    <span className="text-[#003366]">{selectedExpense?.description}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest pt-1">
                                    <span className="text-slate-500">Valor a Reintegrar ao Caixa</span>
                                    <span className="text-emerald-700 font-mono text-sm leading-none">+{fmtAOA(selectedExpense?.amount || 0, format)}</span>
                                </div>
                            </div>

                            <FormField label="Justificativa da Auditoria (Obrigatório) *">
                                <textarea
                                    className="w-full bg-white border border-[#C8D1D9] p-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#003366] resize-none appearance-none"
                                    rows={3}
                                    placeholder="Indique o motivo fundamentado para a anulação desta despesa..."
                                    value={cancelReason}
                                    onChange={e => setCancelReason(e.target.value)}
                                />
                            </FormField>
                        </div>

                        <div className="flex bg-slate-50 border-t border-[#C8D1D9]">
                            <button
                                onClick={() => setShowCancelModal(false)}
                                className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-[#C8D1D9]/20 transition-colors border-r border-[#C8D1D9]"
                            >
                                Abortar
                            </button>
                            <button
                                onClick={handleCancelConfirm}
                                disabled={cancellingId !== null || !cancelReason.trim()}
                                className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-red-700 hover:bg-red-700 hover:text-white disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400 transition-colors flex justify-center items-center gap-2"
                            >
                                {cancellingId ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <>
                                        <CheckCircle2 size={14} /> Confirmar Reintegração
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

