'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Search,
    FileText,
    History,
    ArrowLeft,
    CheckCircle2,
    Clock,
    Filter,
    ArrowRight,
    RefreshCw,
    ShieldCheck,
    Zap,
    ExternalLink,
    TrendingUp,
    Bookmark
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

export default function FaturasPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/faturas/hoje');
            if (res.ok) setInvoices(await res.json());
        } catch (error) {
            toast.error('Erro ao carregar faturas diárias.');
        } finally {
            setLoading(false);
        }
    };

    const filteredInvoices = invoices.filter(f =>
        f.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
        f.clientName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.push('/tesouraria')}
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all group border border-white/5"
                    >
                        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-[10px] font-black uppercase text-purple-400 tracking-widest flex items-center gap-2 italic">
                                <FileText size={12} /> Facturação em Tempo Real
                            </span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 italic">// SALES AUDIT</span>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tighter m-0 italic uppercase flex items-center gap-4">
                            Emissão de <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">Documentos</span>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Procurar fatura ou cliente..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-[18px] py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:border-purple-500/50 transition-all"
                        />
                    </div>
                    <Link
                        href="/tesouraria/faturas/arquivo"
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-300 rounded-[18px] transition-all border border-white/5 flex items-center gap-2 font-black uppercase text-[10px] tracking-widest"
                    >
                        <History size={18} /> Arquivo Geral
                    </Link>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="glass-card rounded-[32px] overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none rotate-12">
                    <Bookmark size={140} />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/80">
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-purple-500/50">Nº DOCUMENTO</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-purple-500/50">DATA / HORA</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-purple-500/50">CLIENTE / ENTIDADE</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-purple-500/50 text-right">VALOR TOTAL</th>
                                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-purple-500/50 text-center">ESTADO</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-24 text-center">
                                        <div className="flex flex-col items-center gap-4 text-slate-500 font-black italic">
                                            <RefreshCw className="animate-spin text-purple-500" size={40} />
                                            SINCRONIZANDO DISPOSITIVOS DE FATURAÇÃO...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-24 text-center text-slate-500 font-bold italic opacity-60 uppercase tracking-widest">
                                        Nenhum documento fiscal emitido no período atual.
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((f) => (
                                    <tr key={f.id} className="hover:bg-purple-500/5 transition-colors group">
                                        <td className="px-8 py-6 font-black text-white italic tracking-tight group-hover:text-purple-400 transition-colors uppercase">
                                            {f.invoiceNo}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="text-slate-300 font-bold">{new Date(f.createdAt).toLocaleDateString()}</div>
                                            <div className="text-[10px] font-black text-slate-600 uppercase italic flex items-center gap-1">
                                                <Clock size={10} /> {new Date(f.createdAt).toLocaleTimeString()}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="text-white font-black uppercase tracking-tight italic">{f.clientName || 'CONSUMIDOR FINAL'}</div>
                                            <div className="text-[10px] font-black text-slate-500 mt-1 uppercase tracking-widest opacity-60">NIF: {f.clientNif || '999999999'}</div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="text-2xl font-black text-white tracking-tighter">
                                                {formatCurrency(f.totalAmount)}
                                            </div>
                                            <div className="text-[10px] font-black text-purple-600 uppercase tracking-tighter">Imposto Incluído</div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm">
                                                LIQUIDADO
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer Alert Strip */}
            <div className="flex items-center justify-between px-8 py-6 glass rounded-[28px] border border-white/5 mt-auto">
                <div className="flex items-center gap-6">
                    <div className="p-4 bg-purple-500/10 rounded-2xl text-purple-400">
                        <Zap size={24} className="animate-pulse" />
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-white italic uppercase tracking-tighter">Conformidade AGT Certificada</h4>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1 opacity-70">Assinatura Digital Ativa via Algoritmo RSA-SHA256</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-3">
                        <TrendingUp size={16} className="text-emerald-500" />
                        <span className="text-xs font-black text-white">{formatCurrency(invoices.reduce((a, b) => a + b.totalAmount, 0))}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
