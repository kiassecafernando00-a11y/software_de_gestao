'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Download,
    RefreshCw,
    Search,
    Printer,
    FileSpreadsheet,
    Filter,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Activity,
    Layers,
    Calendar,
    ChevronDown,
    Zap,
    Scale,
    PieChart,
    ArrowUpRight,
    SearchX,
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
    StatusBadge
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

export default function BalanceteGeralPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('ALL');

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/accounting/reports/trial-balance`);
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
    }, []);

    const fmt = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    const filteredItems = data?.items?.filter((item: any) => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.code.includes(searchTerm);
        if (filterType === 'ALL') return matchesSearch;
        return matchesSearch && item.type === filterType;
    }) || [];

    const totalDebits = filteredItems.reduce((s: number, i: any) => s + i.debit, 0);
    const totalCredits = filteredItems.reduce((s: number, i: any) => s + i.credit, 0);
    const debitBalance = filteredItems.filter((i: any) => i.closingBalance > 0).reduce((s: number, i: any) => s + i.closingBalance, 0);
    const creditBalance = Math.abs(filteredItems.filter((i: any) => i.closingBalance < 0).reduce((s: number, i: any) => s + i.closingBalance, 0));

    const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Scale}
                title="Balancete Geral de Verificação"
                subtitle="Consolidação Analítica de Saldos e Movimentações Financeiras"
                breadcrumb={['Módulos', 'Contabilidade', 'Balancete Geral']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchData}
                loading={loading}
                statusText={isBalanced ? "ESTADO: BALANCEADO" : "ERRO DE CONCILIAÇÃO"}
                statusOk={isBalanced}
            >
                <ActionButton icon={Printer} label="Imprimir" variant="secondary" onClick={() => window.print()} />
                <ActionButton icon={FileSpreadsheet} label="Exportar Excel" variant="primary" />
            </ContextHeader>

            {/* Premium Stats Grid v3 */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="TOTAL DÉBITOS"
                    value={fmt(totalDebits)}
                    icon={TrendingUp}
                    highlight
                />
                <KPIItem
                    label="TOTAL CRÉDITOS"
                    value={fmt(totalCredits)}
                    icon={TrendingDown}
                />
                <KPIItem
                    label="SALDO DEVEDOR"
                    value={fmt(debitBalance)}
                    icon={Activity}
                    trend="neutral"
                    trendValue="ACTIVO"
                />
                <KPIItem
                    label="SALDO CREDOR"
                    value={fmt(creditBalance)}
                    icon={PieChart}
                    trend="up"
                    trendValue="PASSIVO"
                />
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Filtrar por código ou descrição de conta..."
                totalRecords={filteredItems.length}
                leftContent={
                    <div className="flex gap-2 ml-6">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="h-10 px-4 text-[10px] font-black uppercase tracking-[0.15em] bg-white border border-[#C8D1D9] text-slate-700 outline-none focus:border-[#003366] transition-all cursor-pointer appearance-none pr-10 hover:border-slate-400"
                            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2364748b%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                        >
                            <option value="ALL">Todas as Classes</option>
                            <option value="ASSET">Classes 1 & 2 - Ativos</option>
                            <option value="LIABILITY">Classe 3 - Passivos</option>
                            <option value="EQUITY">Classe 5 - Capital</option>
                            <option value="REVENUE">Classe 6 - Proveitos</option>
                            <option value="EXPENSE">Classe 7 - Custos</option>
                        </select>
                    </div>
                }
            />

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1600px] mx-auto pb-20">
                    <ERPTable
                        headers={['CONTA / RUBRICA', 'DESIGNAÇÃO DA CONTA', 'SALDO INICIAL', 'DÉBITOS', 'CRÉDITOS', 'SALDO FINAL']}
                        loading={loading}
                    >
                        {filteredItems.length > 0 ? filteredItems.map((item: any, idx: number) => (
                            <tr key={idx} className="group hover:bg-blue-50/30 border-b border-slate-50 last:border-0 transition-all">
                                <td className="px-6 py-4 border-r border-slate-50 w-44 font-mono text-[13px] font-black text-[#003366] tracking-tighter">
                                    {item.code}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 font-black text-slate-800 uppercase text-[12px] tracking-tight group-hover:text-[#003366] transition-colors">
                                    {item.name}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right font-mono text-[12px] text-slate-500 font-bold whitespace-nowrap">
                                    {fmt(item.openingBalance)}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right font-mono text-[12px] text-emerald-600 font-black whitespace-nowrap">
                                    {fmt(item.debit)}
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right font-mono text-[12px] text-rose-600 font-black whitespace-nowrap">
                                    ({fmt(item.credit)})
                                </td>
                                <td className={`px-6 py-4 text-right font-mono text-[13px] font-black whitespace-nowrap ${item.closingBalance >= 0 ? 'text-slate-900 bg-slate-50/50' : 'text-rose-700 bg-rose-50/30'}`}>
                                    {fmt(item.closingBalance)}
                                </td>
                            </tr>
                        )) : !loading && (
                            <tr>
                                <td colSpan={6} className="py-32 text-center bg-white">
                                    <div className="flex flex-col items-center gap-6 relative overflow-hidden">
                                        <div className="absolute inset-0 opacity-[0.02] flex items-center justify-center -rotate-12 pointer-events-none">
                                            <Scale size={400} />
                                        </div>
                                        <div className="p-8 bg-slate-50 border border-slate-200 relative z-10">
                                            <SearchX size={64} strokeWidth={1} className="text-slate-200" />
                                        </div>
                                        <div className="space-y-2 relative z-10">
                                            <h4 className="text-[14px] font-black uppercase tracking-[0.3em] text-slate-400">Sem Dados no Período</h4>
                                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Ajuste os filtros para visualizar a movimentação</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </ERPTable>

                    {data && (
                        <div className="mt-10 p-8 bg-white border border-[#C8D1D9] flex flex-col md:flex-row justify-between items-center gap-8 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#003366]"></div>
                            <div className="flex gap-12 items-center">
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Rubricas Auditadas</span>
                                    <span className="text-[18px] font-black text-[#003366] tracking-tighter">{filteredItems.length} REGISTOS</span>
                                </div>
                                <div className="w-px h-10 bg-slate-100 hidden md:block" />
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Status de Integridade</span>
                                    <div className="flex items-center gap-2.5">
                                        <CheckCircle2 size={16} className={isBalanced ? "text-emerald-500" : "text-rose-500"} />
                                        <span className={`text-[12px] font-black uppercase tracking-tight ${isBalanced ? "text-emerald-700" : "text-rose-700"}`}>
                                            {isBalanced ? "SALDOS CONCILIADOS" : "DIVERGÊNCIA DETECTADA"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-1">Consolidação Final</span>
                                    <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest">{new Date().toLocaleString('pt-AO')}</span>
                                </div>
                                <div className="p-4 bg-slate-50 border border-slate-100 text-[#003366] shadow-sm">
                                    <Activity size={24} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </ERPPageWrapper>
    );
}
