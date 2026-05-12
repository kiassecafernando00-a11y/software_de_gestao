'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    FileText,
    Printer,
    Download,
    ArrowLeft,
    Calendar,
    RefreshCw,
    ShieldCheck,
    Zap,
    TrendingUp,
    TrendingDown,
    Activity,
    Search,
    Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

export default function DailyReportPage() {
    const router = useRouter();
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchReport();
    }, [date]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/treasury/reports/daily?date=${date}`);
            if (res.ok) setReport(await res.json());
        } catch (error) {
            toast.error('Erro ao gerar relatório diário.');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-10 animate-fade-in pb-12 print:p-0">
            {/* Header - Hidden on Print */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8 print:hidden">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.push('/tesouraria')}
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all group border border-white/5"
                    >
                        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] font-black uppercase text-amber-400 tracking-widest flex items-center gap-2 italic">
                                <Activity size={12} /> Fechamento de Caixa
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 italic">// DAILY FINANCIAL SNAPSHOT</span>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tighter m-0 italic uppercase flex items-center gap-4">
                            Relatório <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Diário</span>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-slate-900/60 border border-white/10 rounded-[18px] px-6 py-4 text-white font-black uppercase text-xs tracking-widest focus:outline-none focus:border-amber-500/50 transition-all"
                    />
                    <button
                        onClick={handlePrint}
                        className="p-4 bg-white/5 hover:bg-white/10 text-white rounded-[18px] border border-white/5 flex items-center gap-3 font-black uppercase text-xs tracking-widest transition-all"
                    >
                        <Printer size={20} /> Imprimir
                    </button>
                </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 print:grid-cols-2">
                <div className="glass p-8 rounded-[32px] border-l-4 border-l-emerald-500 relative overflow-hidden group">
                    <div className="absolute right-0 bottom-0 p-4 text-emerald-500/5 rotate-12 group-hover:rotate-0 transition-transform">
                        <TrendingUp size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Total Entradas</span>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter">
                        {loading ? '...' : formatCurrency(report?.incomes || 0)}
                    </h3>
                </div>

                <div className="glass p-8 rounded-[32px] border-l-4 border-l-red-500 relative overflow-hidden group">
                    <div className="absolute right-0 bottom-0 p-4 text-red-500/5 rotate-12 group-hover:rotate-0 transition-transform">
                        <TrendingDown size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Total Saídas</span>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter">
                        {loading ? '...' : formatCurrency(report?.expenses || 0)}
                    </h3>
                </div>

                <div className="glass p-8 rounded-[32px] border-l-4 border-l-blue-500 relative overflow-hidden group">
                    <div className="absolute right-0 bottom-0 p-4 text-blue-500/5 rotate-12 group-hover:rotate-0 transition-transform">
                        <Activity size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Saldo do Dia</span>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter">
                        {loading ? '...' : formatCurrency((report?.incomes || 0) - (report?.expenses || 0))}
                    </h3>
                </div>

                <div className="glass p-8 rounded-[32px] border-l-4 border-l-purple-500 relative overflow-hidden group">
                    <div className="absolute right-0 bottom-0 p-4 text-purple-500/5 rotate-12 group-hover:rotate-0 transition-transform">
                        <FileText size={80} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Transações</span>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter">
                        {loading ? '...' : report?.count || 0} MVTS.
                    </h3>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="glass-card rounded-[40px] overflow-hidden shadow-2xl relative">
                <div className="p-8 border-b border-white/5 bg-slate-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
                            <Zap size={20} />
                        </div>
                        <h3 className="text-base font-black text-white uppercase italic tracking-tighter">Detalhamento Transacional diário</h3>
                    </div>
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Documento Interno de Auditoria</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/80">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">HOUVE ÀS</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">DESCRIÇÃO DO LANÇAMENTO</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5 text-right">MONTANTE UNITÁRIO</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5 text-center">TIPO</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="py-20 text-center">
                                        <RefreshCw className="animate-spin text-amber-500 mx-auto" size={32} />
                                    </td>
                                </tr>
                            ) : report?.transactions?.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-20 text-center text-slate-600 font-bold uppercase italic tracking-widest">Sem movimentos no dia selecionado.</td>
                                </tr>
                            ) : (
                                report?.transactions?.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-amber-500/5 transition-colors">
                                        <td className="px-8 py-6 text-white font-black text-sm italic tracking-tight">{new Date(t.date).toLocaleTimeString()}</td>
                                        <td className="px-8 py-6">
                                            <div className="text-white font-black uppercase text-sm tracking-tight italic">{t.description || 'MOVIMENTO GERAL'}</div>
                                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">META: {t.category?.replace('_', ' ')}</div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className={`text-lg font-black tracking-tighter ${t.type === 'INCOME' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {formatCurrency(t.amount)}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${t.type === 'INCOME' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                                {t.type === 'INCOME' ? 'ENTRADA' : 'SAÍDA'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Print Signature Line */}
            <div className="hidden print:block mt-20 border-t border-slate-300 pt-10">
                <div className="flex justify-between items-end">
                    <div className="text-center w-64 border-t border-slate-900 pt-2">
                        <p className="text-[10px] font-black uppercase">O Operador</p>
                    </div>
                    <div className="text-center w-64 border-t border-slate-900 pt-2">
                        <p className="text-[10px] font-black uppercase">O Gerente de Tesouraria</p>
                    </div>
                </div>
                <div className="mt-8 text-center text-[8px] text-slate-500 uppercase font-bold italic">
                    Gerado automaticamente pelo Sistema Nexus ERP às {new Date().toLocaleString()}
                </div>
            </div>
        </div>
    );
}
