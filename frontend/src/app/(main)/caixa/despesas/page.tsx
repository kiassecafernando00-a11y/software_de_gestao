'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus, CheckCircle, XCircle, Clock, Receipt,
    DollarSign, TrendingDown, X
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

interface ExpenseRequest {
    id: string;
    amount: number;
    reason: string;
    status: string;
    createdAt: string;
}

const fmtAOA = (v: number) =>
    new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v) + ' AOA';

export default function CaixaDespesasPage() {
    const [expenses, setExpenses] = useState<ExpenseRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function fetchExpenses() {
        setLoading(true);
        try {
            const res = await fetch('/api/financeiro/despesas');
            if (res.ok) setExpenses(await res.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }

    useEffect(() => { fetchExpenses(); }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/financeiro/despesas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount, reason }),
            });
            if (res.ok) {
                setShowForm(false);
                setAmount('');
                setReason('');
                fetchExpenses();
                toast.success('Solicitação enviada com sucesso!');
            } else {
                toast.error('Erro ao enviar solicitação.');
            }
        } catch { toast.error('Erro de conexão.'); }
        finally { setSubmitting(false); }
    }

    const filtered = expenses.filter(e => {
        const s = search.toLowerCase();
        return !s || e.reason?.toLowerCase().includes(s);
    });

    const approved = expenses.filter(e => e.status === 'APPROVED');
    const pending = expenses.filter(e => e.status === 'PENDING');
    const rejected = expenses.filter(e => e.status === 'REJECTED');
    const totalApproved = approved.reduce((a, e) => a + (e.amount || 0), 0);

    const STATUS_MAP: Record<string, { icon: any; cls: string; label: string }> = {
        APPROVED: { icon: CheckCircle, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Aprovado' },
        REJECTED: { icon: XCircle, cls: 'bg-red-50 text-red-600 border-red-200', label: 'Rejeitado' },
        PENDING: { icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Em Revisão' },
    };

    const columns = [
        {
            key: 'createdAt', header: 'Data / Hora', width: '140px',
            render: (v: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{new Date(v).toLocaleDateString('pt-AO')}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(v).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            )
        },
        {
            key: 'reason', header: 'Finalidade / Motivo',
            render: (v: any) => <span className="text-xs text-slate-700 font-medium">{v}</span>
        },
        {
            key: 'amount', header: 'Montante (AOA)', width: '160px', align: 'right' as const,
            render: (v: any) => <span className="font-mono text-xs font-black text-slate-800">{fmtAOA(v)}</span>
        },
        {
            key: 'status', header: 'Estado', width: '120px', align: 'center' as const,
            render: (v: any) => {
                const cfg = STATUS_MAP[v] || STATUS_MAP['PENDING'];
                return (
                    <span className={`text-[8px] font-black px-2 py-0.5 border uppercase tracking-widest flex items-center justify-center gap-1 w-fit mx-auto ${cfg.cls}`}>
                        <cfg.icon size={8} /> {cfg.label}
                    </span>
                );
            }
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Receipt}
                title="Solicitações de Despesas"
                subtitle="Caixa — Pedidos de verbas, reembolsos e pequenos gastos operacionais"
                breadcrumb={['Sistema', 'Caixa', 'Despesas']}
                onRefresh={fetchExpenses}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-4 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total de Pedidos</span>
                    <span className="text-base font-black text-[#003366]">{expenses.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Aprovados</span>
                    <span className="text-base font-black text-emerald-700">{approved.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Em Revisão</span>
                    <span className="text-base font-black text-amber-600">{pending.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total Aprovado (AOA)</span>
                    <span className="text-base font-black text-slate-800 font-mono">{fmtAOA(totalApproved)}</span>
                </div>
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por motivo ou finalidade..."
                totalRecords={filtered.length}
            >
                <ActionButton icon={Plus} label="Nova Solicitação" variant="primary" onClick={() => setShowForm(true)} />
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable columns={columns} data={filtered} loading={loading} />
            </div>

            {/* Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <Receipt size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Nova Solicitação de Despesa</span>
                            </div>
                            <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <FormField label="Montante Solicitado (AOA) *">
                                <div className="relative">
                                    <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <ERPInput
                                        type="number"
                                        placeholder="0.00"
                                        required
                                        value={amount}
                                        onChange={e => setAmount(e.target.value)}
                                        className="pl-8 font-mono text-right text-base font-black"
                                    />
                                </div>
                            </FormField>
                            <FormField label="Motivo / Finalidade da Despesa *">
                                <textarea
                                    required
                                    rows={4}
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                    placeholder="Descreva detalhadamente o motivo da despesa..."
                                    className="w-full border border-[#C8D1D9] bg-white text-slate-800 px-3 py-2 text-[11px] placeholder:text-slate-300 focus:outline-none focus:border-[#003366] rounded-none resize-none"
                                />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50">
                                    {submitting ? 'A enviar...' : 'Enviar Solicitação'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
