'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Calendar,
    Search,
    RefreshCw,
    ShieldCheck,
    History,
    Receipt,
    ChevronRight,
    SearchX
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

interface DailyArchive {
    date: string;
    count: number;
    totalAmount: number;
    weekday: string;
}

export default function FaturasArquivoPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [days, setDays] = useState<DailyArchive[]>([]);

    useEffect(() => {
        // Simulação de dados para o arquivo digital
        const mockDays: DailyArchive[] = [
            { date: '2024-03-20', count: 45, totalAmount: 850000, weekday: 'Quarta-feira' },
            { date: '2024-03-19', count: 38, totalAmount: 720000, weekday: 'Terça-feira' },
            { date: '2024-03-18', count: 52, totalAmount: 1100000, weekday: 'Segunda-feira' },
            { date: '2024-03-15', count: 30, totalAmount: 580000, weekday: 'Sexta-feira' },
            { date: '2024-03-14', count: 41, totalAmount: 690000, weekday: 'Quinta-feira' },
            { date: '2024-03-13', count: 29, totalAmount: 450000, weekday: 'Quarta-feira' },
        ];

        setTimeout(() => {
            setDays(mockDays);
            setLoading(false);
        }, 800);
    }, []);

    const filteredDays = days.filter(day =>
        day.date.includes(searchTerm) ||
        day.weekday.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 animate-pulse">
                <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin shadow-[0_0_30px_rgba(59,130,246,0.2)]"></div>
                <p className="text-blue-400 font-bold uppercase tracking-[0.4em] text-[10px]">Acedendo ao Arquivo Central...</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in pb-12" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Header Area Premium Forçado */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-10 border-b border-white/5">
                <div>
                    <div className="flex items-center gap-4 mb-3">
                        <button
                            onClick={() => router.push('/tesouraria')}
                            className="bg-white/5 p-3 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all border border-white/5 shadow-inner"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500 font-inter">Audit Trail</span>
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tighter m-0 flex items-center gap-4 italic uppercase">
                        Arquivo <span className="text-slate-500 group-hover:text-blue-500 transition-colors">Digital</span>
                    </h1>
                    <p className="text-slate-500 font-medium mt-3 flex items-center gap-3 text-lg opacity-80 italic">
                        <ShieldCheck size={20} className="text-emerald-500" /> Custódia segura e rastreabilidade integral de emissões diárias
                    </p>
                </div>

                <div className="relative w-full md:w-[400px] group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Pesquisar por data ou documento..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-[24px] py-4 pl-16 pr-6 text-white placeholder:text-slate-600 outline-none focus:border-blue-500/40 transition-all text-sm font-medium"
                    />
                </div>
            </div>

            {/* KPI Summary Strip Forçado */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem'
                }}
            >
                <div className="glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-700">
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="p-4 bg-blue-500/15 rounded-3xl text-blue-500 shadow-lg shadow-blue-900/20 border border-blue-500/10">
                            <History size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1.5">Arquivamento Activo</p>
                            <h3 className="text-3xl font-black text-white m-0 tracking-tighter italic leading-none">{days.length} Dias</h3>
                        </div>
                    </div>
                </div>

                <div className="glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-700">
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="p-4 bg-emerald-500/15 rounded-3xl text-emerald-500 shadow-lg shadow-emerald-900/20 border border-emerald-500/10">
                            <ShieldCheck size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1.5">Conformidade Auditada</p>
                            <h3 className="text-3xl font-black text-white m-0 tracking-tighter italic leading-none">100% Validado</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid de Dias Forçado */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
                    gap: '2.5rem'
                }}
            >
                {filteredDays.length === 0 ? (
                    <div className="col-span-full py-40 flex flex-col items-center justify-center opacity-20">
                        <SearchX className="mb-6 text-slate-600" size={48} />
                        <p className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-500 text-center">Nenhum registo localizado para a pesquisa</p>
                    </div>
                ) : (
                    filteredDays.map((day, idx) => (
                        <div
                            key={idx}
                            onClick={() => router.push(`/tesouraria/faturas/arquivo/${day.date}`)}
                            className="glass group p-2 rounded-[48px] hover:scale-[1.02] active:scale-[0.98] transition-all duration-500 cursor-pointer border border-white/5 hover:border-blue-500/30 shadow-2xl relative overflow-hidden"
                            style={{ backdropFilter: 'blur(32px)' }}
                        >
                            <div className="bg-slate-900/50 p-10 rounded-[44px] group-hover:bg-slate-900/70 transition-all duration-500 relative overflow-hidden border border-white/5">
                                <div className="flex justify-between items-start mb-10 relative z-10">
                                    <div className="p-5 bg-blue-600/15 rounded-[24px] text-blue-500 shadow-inner group-hover:rotate-6 group-hover:scale-110 transition-all duration-700">
                                        <Calendar size={32} strokeWidth={2.5} />
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest mb-1 group-hover:text-blue-400 transition-colors">Vol. Diário</span>
                                        <h4 className="text-2xl font-black text-white tracking-tighter m-0 group-hover:text-blue-300 transition-colors italic leading-none">{formatCurrency(day.totalAmount)}</h4>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <div className="flex flex-col">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1 leading-none italic">Referência Temporal</p>
                                        <h3 className="text-3xl font-black text-white tracking-tighter m-0 uppercase italic">{day.date}</h3>
                                    </div>
                                    <div className="flex items-center gap-3 pt-2">
                                        <div className="flex-1 h-[2px] bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-600 w-full group-hover:animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
                                        </div>
                                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{day.count} Documentos</span>
                                    </div>
                                </div>

                                <div className="absolute -right-24 -bottom-24 opacity-[0.02] text-white rotate-45 pointer-events-none group-hover:opacity-[0.08] group-hover:rotate-12 group-hover:scale-125 transition-all duration-1000">
                                    <Receipt size={300} />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
