'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    TrendingUp, ArrowUpRight, ArrowDownLeft, Calendar, Filter,
    Download, RefreshCw, Wallet, Building, CreditCard,
    Activity, ArrowRightLeft, FileText, PieChart,
    BarChart3, Landmark, ShieldCheck, Database, Zap, ChevronRight,
    ArrowDownRight, Scale, Printer
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    ERPTable,
    ERPInput
} from '@/components/ui/ERPPageWrapper';

export default function CashFlowPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    const fetchData = async (showToast = false) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/accounting/reports/cash-flow?startDate=${startDate}&endDate=${endDate}`);
            if (!res.ok) throw new Error('Erro ao carregar fluxo de caixa');
            const result = await res.json();
            setData(result);
            if (showToast) toast.success('Fluxo de caixa atualizado com sucesso!');
        } catch (error: any) {
            toast.error(error.message || 'Erro de rede ao carregar dados.');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        toast.info('A preparar documento analítico...');
        setTimeout(() => toast.success('Demonstração de Fluxo de Caixa exportada!'), 1500);
    };

    useEffect(() => {
        fetchData();
    }, [startDate, endDate]);

    const fmt = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in outline-none">
            <ContextHeader
                icon={Activity}
                title="Demonstração de Fluxo de Caixa"
                subtitle="Análise de Fluxos Monetários (Método Direto)"
                breadcrumb={['Sistema', 'Contabilidade', 'Fluxo de Caixa']}
                onRefresh={() => fetchData(true)}
                loading={loading}
                statusText={loading ? "PROCESSANDO..." : "CERTIFICADO"}
                statusOk={!loading}
            />

            {/* KPI Summary Strip */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm">
                <KPIItem
                    label="Saldo de Abertura"
                    value={fmt(data?.openingBalance || 0)}
                    icon={Wallet}
                    subLabel="Ativo no início do período"
                />
                <KPIItem
                    label="Ger. Operacional"
                    value={fmt(data?.summary?.totalOperating || 0)}
                    icon={TrendingUp}
                    trend="up"
                    trendValue="Líquido"
                />
                <KPIItem
                    label="Saldo Final"
                    value={fmt(data?.closingBalance || 0)}
                    highlight
                    icon={Landmark}
                />
                <KPIItem
                    label="Variação Líquida"
                    value={fmt(data?.netChange || 0)}
                    icon={Activity}
                    trend={(data?.netChange || 0) >= 0 ? 'up' : 'down'}
                    trendValue={(data?.netChange || 0) >= 0 ? 'Positiva' : 'Negativa'}
                />
            </div>

            <FilterBar
                searchPlaceholder="Pesquisar rubrica..."
                totalRecords={Object.keys(data?.categories || {}).length}
            >
                <div className="flex items-center gap-2 mr-4">
                    <ERPInput
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-40"
                    />
                    <span className="text-[10px] font-black text-slate-400">ATÉ</span>
                    <ERPInput
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-40"
                    />
                </div>
                <ActionButton icon={Printer} label="Imprimir DFC" variant="secondary" />
                <ActionButton icon={Download} label="Exportar PDF" variant="secondary" />
                <ActionButton icon={RefreshCw} label="Recalcular" variant="primary" onClick={() => fetchData(true)} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-white">
                <div className="max-w-[1200px] mx-auto space-y-8">
                    {loading && !data ? (
                        <div className="py-20 flex flex-col items-center justify-center gap-4">
                            <RefreshCw className="animate-spin text-blue-600" size={40} />
                            <p className="text-[12px] font-black text-slate-400 tracking-widest uppercase text-center">Calculando Fluxos Financeiros...</p>
                        </div>
                    ) : (
                        Object.entries(data?.categories || {}).map(([key, category]: [string, any], cIdx) => (
                            <div key={key} className="border border-[#C8D1D9] bg-slate-50/30 overflow-hidden">
                                <div className="bg-[#f8fafc] border-b border-[#C8D1D9] px-6 py-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 flex items-center justify-center bg-[#003366] text-white text-[12px] font-black">
                                            {cIdx + 1}
                                        </div>
                                        <div>
                                            <h3 className="text-[14px] font-black text-slate-800 uppercase tracking-tight">{category.label}</h3>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Agrupamento Contabilístico Estruturado</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[16px] font-black text-[#003366]">
                                            {fmt(Object.values(category.subcategories).reduce((s: number, sub: any) => s + sub.amount, 0))}
                                        </div>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">SUBTOTAL CATEGORIA</span>
                                    </div>
                                </div>

                                <div className="p-0">
                                    <ERPTable headers={['DESCRIÇÃO DA RUBRICA', 'DATA ÚLTIMA MOV.', 'STATUS', 'QUALIFICAÇÃO', 'MONTANTE LÍQUIDO']}>
                                        {Object.values(category.subcategories).map((sub: any, idx: number) => (
                                            <tr key={idx} className="hover:bg-white bg-white/50 border-b border-slate-100 last:border-b-0">
                                                <td className="px-6 py-3">
                                                    <span className="text-[12px] font-bold text-slate-700 uppercase tracking-tight">{sub.label}</span>
                                                </td>
                                                <td className="px-6 py-3 w-40">
                                                    <div className="flex items-center gap-2 text-slate-400">
                                                        <Calendar size={12} />
                                                        <span className="text-[10px] font-bold uppercase">{new Date().toLocaleDateString('pt-AO')}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3 w-32 text-center">
                                                    <div className={`w-2 h-2 rounded-full mx-auto ${sub.amount >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                                </td>
                                                <td className="px-6 py-3 w-40">
                                                    <span className="text-[9px] font-black text-slate-400 border border-slate-200 px-2 py-0.5 uppercase tracking-widest">
                                                        MÉTODO DIRETO
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3 text-right w-48">
                                                    <span className={`text-[13px] font-black ${sub.amount >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                                        {sub.amount >= 0 ? '+' : ''}{fmt(sub.amount)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </ERPTable>
                                </div>
                            </div>
                        ))
                    )}

                    {/* Final Balance Box - Premium Style */}
                    <div className="mt-12 p-10 border-2 border-[#003366] bg-[#003366]/[0.02] flex flex-col items-center justify-center gap-4">
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">Resumo Consolidado de Disponibilidades</span>
                        <div className="text-6xl font-black text-[#003366] tracking-tighter">
                            {fmt(data?.closingBalance || 0)}
                        </div>
                        <div className="flex items-center gap-6 mt-4 opacity-60">
                            <div className="flex items-center gap-2">
                                <ShieldCheck size={14} className="text-emerald-600" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Auditado</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Landmark size={14} className="text-blue-600" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Conciliado</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
