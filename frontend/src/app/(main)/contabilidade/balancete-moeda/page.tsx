'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Globe,
    ArrowLeftRight,
    Download,
    RefreshCw,
    DollarSign,
    BarChart3,
    Search,
    ChevronDown,
    ArrowLeft,
    Printer,
    FileSpreadsheet,
    Banknote,
    TrendingUp,
    Zap,
    Scale,
    Currency,
    Coins,
    ArrowUpRight,
    SearchX,
    TrendingDown,
    CheckCircle2
} from 'lucide-react';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    KPIItem,
    ActionButton,
    ERPTable,
    SectionHeader,
    StatusBadge,
    FormField,
    ERPSelect,
    ERPInput
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

export default function ForexBalancePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [currency, setCurrency] = useState('USD');
    const [rate, setRate] = useState(850);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/accounting/reports/forex-balance?currency=${currency}&rate=${rate}`);
            if (!res.ok) throw new Error('Erro ao carregar balancete');
            const result = await res.json();
            setData(result);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currency, rate]);

    const formatAOA = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const formatTarget = (val: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(val);
    };

    const filteredItems = data?.items?.filter((item: any) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.includes(searchTerm)
    ) || [];

    const totalAOA = filteredItems.reduce((s: number, i: any) => s + i.balanceAOA, 0);
    const totalTarget = filteredItems.reduce((s: number, i: any) => s + i.balanceTarget, 0);

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Globe}
                title="Balancete de Verificação Multi-moeda"
                subtitle="Conversão Dinâmica e Auditoria Cambial de Saldos Contabilísticos"
                breadcrumb={['Módulos', 'Contabilidade', 'Balancete Moeda']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchData}
                loading={loading}
                statusText={loading ? "CONVERTENDO..." : "CÂMBIO ACTUALIZADO"}
                statusOk={!loading}
            >
                <ActionButton icon={Printer} label="Imprimir" variant="secondary" onClick={() => window.print()} />
                <ActionButton icon={FileSpreadsheet} label="Exportar Excel" variant="primary" />
            </ContextHeader>

            {/* Forex Controller Bar Premium v3 */}
            <div className="bg-white border-b border-[#C8D1D9] p-6 flex flex-wrap items-center gap-10 shadow-sm shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-50 border border-purple-100 shadow-sm">
                        <Coins size={20} className="text-purple-600" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Moeda Referencial</span>
                        <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="text-[13px] font-black text-[#003366] bg-transparent outline-none border-none py-0 h-auto cursor-pointer uppercase tracking-tight"
                        >
                            <option value="USD">USD - Dólar Americano</option>
                            <option value="EUR">EUR - Euro Europeu</option>
                            <option value="ZAR">ZAR - Rand Sul-Africano</option>
                        </select>
                    </div>
                </div>

                <div className="w-px h-10 bg-slate-100 hidden md:block" />

                <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 border border-emerald-100 shadow-sm">
                        <ArrowLeftRight size={20} className="text-emerald-600" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Taxa de Câmbio (1 {currency} = AOA)</span>
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                value={rate}
                                onChange={(e) => setRate(parseFloat(e.target.value))}
                                className="text-[14px] font-black text-emerald-700 bg-slate-50 border-b-2 border-emerald-200 outline-none w-28 px-1"
                            />
                            <span className="text-[10px] font-black text-slate-400 uppercase">Kwanza (KZ)</span>
                        </div>
                    </div>
                </div>

                <div className="ml-auto flex items-center gap-4 text-right">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Data de Referência</span>
                        <span className="text-[11px] font-black text-slate-600 uppercase tracking-tighter">Hoje, {new Date().toLocaleDateString('pt-AO')}</span>
                    </div>
                    <div className="p-2 border border-slate-100 text-slate-200">
                        <Banknote size={24} />
                    </div>
                </div>
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Filtrar por rubrica ou código da conta corporativa..."
                totalRecords={filteredItems.length}
            />

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1600px] mx-auto pb-20">
                    <ERPTable
                        headers={['AUDIT / CÓDIGO', 'RUBRICA CONTABILÍSTICA', 'SALDO REAL (AOA)', 'FLUXO', `SALDO CONVERTIDO (${currency})`]}
                        loading={loading}
                    >
                        {filteredItems.length > 0 ? filteredItems.map((item: any, idx: number) => (
                            <tr key={idx} className="group hover:bg-blue-50/30 border-b border-slate-50 last:border-0 transition-all">
                                <td className="px-6 py-4 border-r border-slate-50 w-48 font-mono text-[13px] font-black text-purple-700 tracking-tighter">
                                    {item.code}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 font-black text-slate-800 uppercase text-[12px] tracking-tight group-hover:text-[#003366] transition-colors">
                                    {item.name}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right font-mono text-[12px] text-slate-500 font-bold whitespace-nowrap">
                                    {formatAOA(item.balanceAOA)}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-center text-slate-200 group-hover:text-[#003366] transition-colors">
                                    <ArrowLeftRight size={14} />
                                </td>
                                <td className="px-6 py-4 text-right font-mono text-[15px] font-black text-slate-900 bg-purple-50/20 whitespace-nowrap">
                                    {formatTarget(item.balanceTarget)}
                                </td>
                            </tr>
                        )) : !loading && (
                            <tr>
                                <td colSpan={5} className="py-32 text-center bg-white border border-dashed border-slate-200">
                                    <div className="flex flex-col items-center gap-6">
                                        <div className="p-8 bg-slate-50 border border-slate-100 rounded-full">
                                            <SearchX size={64} strokeWidth={1} className="text-slate-200" />
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="text-[14px] font-black uppercase tracking-[0.3em] text-slate-400">Dados Inexistentes</h4>
                                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Ajuste os critérios de conversão ou busca</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </ERPTable>

                    {filteredItems.length > 0 && (
                        <div className="mt-12 p-12 bg-[#003366] text-white flex flex-col md:flex-row justify-between items-center gap-10 shadow-2xl relative overflow-hidden group">
                            {/* Decorative Background Elements */}
                            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:opacity-10 transition-all duration-1000 pointer-events-none">
                                <Globe size={200} strokeWidth={1} />
                            </div>
                            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500"></div>

                            <div className="flex gap-8 items-center relative z-10">
                                <div className="p-5 bg-white/5 border border-white/10 shadow-2xl backdrop-blur-sm group-hover:bg-white/10 transition-colors">
                                    <TrendingUp size={48} className="text-purple-300" strokeWidth={2.5} />
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-[24px] font-black tracking-tighter leading-none mb-2 uppercase">Exposição Cambial Auditada</h3>
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2 size={14} className="text-emerald-400" />
                                        <p className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em]">Consolidação integrada em tempo real</p>
                                    </div>
                                </div>
                            </div>

                            <div className="text-right relative z-10">
                                <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] block mb-4">Total Geral em {currency}</span>
                                <div className="flex flex-col items-end">
                                    <span className="text-[56px] font-black leading-none tracking-[-4px] mb-4 drop-shadow-[0_10px_10px_rgba(0,0,0,0.3)] group-hover:scale-105 transition-transform">
                                        {formatTarget(totalTarget)}
                                    </span>
                                    <div className="px-6 py-2 bg-white/10 border border-white/10 backdrop-blur-md">
                                        <span className="text-[13px] font-black text-emerald-300 font-mono tracking-tight uppercase">Equivalente Real: {formatAOA(totalAOA)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </ERPPageWrapper>
    );
}
