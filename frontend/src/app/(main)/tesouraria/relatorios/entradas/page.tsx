'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    TrendingUp,
    Download,
    ArrowLeft,
    Calendar,
    RefreshCw,
    Activity,
    Filter,
    ArrowRight,
    Search,
    User,
    ChevronRight,
    Zap,
    Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

export default function IncomeReportPage() {
    const router = useRouter();
    const [incomes, setIncomes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        fetchIncomes();
    }, []);

    const fetchIncomes = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/reports/incomes');
            if (res.ok) {
                const data = await res.json();
                setIncomes(data.transactions || []);
                setTotal(data.total || 0);
            }
        } catch (error) {
            toast.error('Erro ao carregar relatório de entradas.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-10 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.push('/tesouraria/relatorios/diario')}
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all group border border-white/5"
                    >
                        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase text-emerald-400 tracking-widest flex items-center gap-2 italic">
                                <TrendingUp size={12} className="animate-pulse" /> Fluxo de Receita
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 italic">// INCOMING REVENUE REPORT</span>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tighter m-0 italic uppercase flex items-center gap-4">
                            Registo de <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">Entradas</span>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="glass px-6 py-4 rounded-[20px] border border-emerald-500/20">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Montante Agregado</span>
                        <h3 className="text-2xl font-black text-emerald-400 italic tracking-tighter m-0">{formatCurrency(total)}</h3>
                    </div>
                    <button
                        onClick={() => { }}
                        className="p-4 bg-white/5 hover:bg-emerald-500/10 text-emerald-400 rounded-[18px] border border-white/5 flex items-center gap-3 font-black uppercase text-xs tracking-widest transition-all"
                    >
                        <Download size={20} /> Exportar CSV
                    </button>
                </div>
            </div>

            {/* List Segment */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-6">
                    <div className="glass-card rounded-[40px] overflow-hidden shadow-2xl relative">
                        <div className="absolute top-0 right-0 p-10 text-emerald-500/5 rotate-12 pointer-events-none">
                            <Zap size={180} />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-900/50">
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">DATA / HORA</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">DESCRIÇÃO DA RECEITA</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5 text-right">VALOR</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {loading ? (
                                        <tr><td colSpan={3} className="py-20 text-center"><RefreshCw className="animate-spin text-emerald-500 mx-auto" /></td></tr>
                                    ) : incomes.length === 0 ? (
                                        <tr><td colSpan={3} className="py-20 text-center text-slate-600 font-bold uppercase italic tracking-widest">Sem registos de entrada.</td></tr>
                                    ) : (
                                        incomes.map((inc) => (
                                            <tr key={inc.id} className="hover:bg-emerald-500/5 transition-colors group">
                                                <td className="px-10 py-8">
                                                    <div className="text-white font-black text-lg italic tracking-tight uppercase group-hover:text-emerald-400">
                                                        {new Date(inc.date).toLocaleDateString()}
                                                    </div>
                                                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest opacity-60">REF: {inc.id.slice(0, 8).toUpperCase()}</div>
                                                </td>
                                                <td className="px-10 py-8">
                                                    <div className="text-white font-black uppercase text-sm tracking-tight italic">{inc.description || 'Venda em Balcão'}</div>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="px-2 py-0.5 bg-white/5 border border-white/5 rounded-[6px] text-[8px] font-black text-slate-500 uppercase tracking-widest">{inc.paymentMethod}</span>
                                                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-[6px] text-[8px] font-black uppercase tracking-widest">VERIFICADO</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-8 text-right">
                                                    <div className="text-2xl font-black text-emerald-400 tracking-tighter">
                                                        {formatCurrency(inc.amount)}
                                                    </div>
                                                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-tighter italic">Lançamento Efetivado</div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div className="glass p-10 rounded-[48px] border border-white/5 space-y-8 group transition-all">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xl font-black text-white italic uppercase tracking-tighter">Insights do Dia</h4>
                            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                                <Activity size={20} />
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center gap-6 p-6 bg-white/5 rounded-[32px] border border-white/5">
                                <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500">
                                    <User size={24} />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Média por Transação</div>
                                    <div className="text-xl font-black text-white italic">{formatCurrency(incomes.length > 0 ? total / incomes.length : 0)}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-6 p-6 bg-white/5 rounded-[32px] border border-white/5">
                                <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500">
                                    <Building2 size={24} />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Maior Lançamento</div>
                                    <div className="text-xl font-black text-white italic">{formatCurrency(Math.max(...incomes.map(i => i.amount), 0))}</div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/5">
                            <button className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-slate-900 rounded-[24px] font-black uppercase text-xs tracking-widest transition-all shadow-xl flex items-center justify-center gap-3">
                                Enviar para Contabilidade <ChevronRight size={18} strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
