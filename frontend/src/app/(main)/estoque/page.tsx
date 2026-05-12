'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Package, Warehouse, Truck, History, Layers, BarChart3, ShieldCheck,
    RefreshCw, Plus, ArrowRight, TrendingUp, Boxes, ClipboardList, Search,
    ChevronRight, Zap, Database, ArrowUpRight, LayoutGrid, RotateCcw, Activity
} from 'lucide-react';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable, StatusBadge,
    KPIItem, ERPInput, ERPSelect, SectionHeader, ModuleCard
} from '@/components/ui/ERPPageWrapper';

export default function InventoryDesktopPage() {
    const router = useRouter();
    const [stats, setStats] = useState({ monthlyOperations: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/estoque/hub-stats')
            .then(res => res.json())
            .then(setStats)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const navItems = [
        {
            title: 'Artigos & Catálogo',
            icon: Package,
            href: '/estoque/produtos',
            desc: 'Gestão de Fichas Técnicas e Preços',
            color: 'bg-[#003366]',
            light: 'bg-blue-50',
            text: 'text-[#003366]'
        },
        {
            title: 'Gestão de Armazéns',
            icon: Warehouse,
            href: '/armazens',
            desc: 'Controlo de Stocks Multidepósito',
            color: 'bg-amber-600',
            light: 'bg-amber-50',
            text: 'text-amber-600'
        },
        {
            title: 'Guias de Transporte',
            icon: Truck,
            href: '/armazens/guias',
            desc: 'Logística de Circulação e Trânsito',
            color: 'bg-emerald-600',
            light: 'bg-emerald-50',
            text: 'text-emerald-600'
        },
        {
            title: 'Audit de Movimentos',
            icon: History,
            href: '/estoque/movimentos',
            desc: 'Histórico de Entradas e Saídas',
            color: 'bg-indigo-600',
            light: 'bg-indigo-50',
            text: 'text-indigo-600'
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Boxes}
                title="Gestão de Stock & Logística SCM"
                subtitle="Cadeia de Abastecimento | Controlo de Inventário de Alta Precisão"
                breadcrumb={['Logística', 'Estoque', 'Dashboard']}
                statusText="SYSTEM_READY"
                statusOk={true}
                onRefresh={() => window.location.reload()}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-6 divide-x divide-slate-200">
                        <div className="text-right">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">OPERACIONALIDADE</p>
                            <p className="text-[12px] font-black text-emerald-600 tracking-tighter leading-none">99.98% OK</p>
                        </div>
                    </div>
                }
            />

            <FilterBar totalRecords={navItems.length} onSearchChange={() => { }}>
                <div className="flex items-center gap-2 mr-4 border-r border-slate-200 pr-4">
                    <span className="text-[10px] text-slate-400 font-black uppercase">Filtro Rápido:</span>
                    <button className="px-2 py-1 bg-white border border-slate-200 text-[9px] font-black text-[#003366] hover:bg-slate-50 uppercase">Tudo</button>
                    <button className="px-2 py-1 bg-white border border-slate-200 text-[9px] font-black text-slate-400 hover:bg-slate-50 uppercase">Alertas</button>
                </div>

                <div className="flex-1 flex items-center justify-center">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Ops Mensais</span>
                            <span className="text-[11px] font-black text-[#003366]">{stats.monthlyOperations}</span>
                        </div>
                    </div>
                </div>

                <ActionButton icon={Plus} label="Novo Artigo" variant="primary" onClick={() => router.push('/estoque/produtos/novo')} />
                <ActionButton icon={Database} label="Sync ERP" variant="secondary" onClick={() => window.location.reload()} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1600px] mx-auto space-y-4">

                    {/* Navigation Cards Grid */}
                    <div className="grid grid-cols-4 gap-3">
                        {navItems.map((item, idx) => (
                            <ModuleCard
                                key={idx}
                                title={item.title}
                                subtitle={item.desc}
                                icon={item.icon}
                                onClick={() => router.push(item.href)}
                                color={idx === 1 ? '#ea580c' : '#003366'}
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-12 gap-4">
                        {/* High Density Table Monitor */}
                        <div className="col-span-8 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="px-3 py-2 bg-slate-50 border-b border-[#C8D1D9] flex justify-between items-center">
                                <h3 className="text-[9px] font-black text-slate-700 uppercase flex items-center gap-2">
                                    <Activity size={13} className="text-[#005FB8]" /> Monitor de Tráfego Logístico (Tempo Real)
                                </h3>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                    <span className="text-[8px] font-black text-slate-400 uppercase">Live_Feed_Active</span>
                                </div>
                            </div>
                            <ERPTable
                                headers={['Ref. Movimento', 'Origem / Destino', 'Fluxo', 'Artigos', 'Integridade']}
                                headerColor="bg-[#003366]"
                            >
                                {[1, 2, 3, 4, 5, 6].map((_, i) => (
                                    <tr key={i} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/20' : 'bg-white'}`}>
                                        <td className="px-3 py-2 border-r border-slate-100 font-black text-[#003366] text-[10px]">
                                            GT/2026/1{450 + i}
                                        </td>
                                        <td className="px-3 py-2 border-r border-slate-100 text-[10px] font-bold text-slate-600 uppercase">
                                            Logística Central {">"} Hub_{i + 1}
                                        </td>
                                        <td className="px-3 py-2 border-r border-slate-100 text-center">
                                            <StatusBadge
                                                status={i % 2 === 0 ? 'success' : 'warning'}
                                                label={i % 2 === 0 ? 'RECEPÇÃO' : 'EXPEDIÇÃO'}
                                            />
                                        </td>
                                        <td className="px-3 py-2 border-r border-slate-100 text-right font-black text-slate-800 text-[10px]">
                                            {(i + 1) * 12}.00 <span className="text-[8px] text-slate-400">UN</span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <ShieldCheck size={14} className="text-emerald-500 mx-auto" strokeWidth={3} />
                                        </td>
                                    </tr>
                                ))}
                            </ERPTable>
                        </div>

                        {/* Side Performance Intelligence */}
                        <div className="col-span-4 space-y-4">
                            <div className="bg-[#003366] p-5 shadow-lg border-b-4 border-[#ff9900] relative overflow-hidden">
                                <h4 className="text-[9px] font-black text-blue-200 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                    <BarChart3 size={14} /> KPI_ANALYTICS_V4
                                </h4>
                                <div className="space-y-4 relative z-10">
                                    <div>
                                        <div className="flex justify-between text-[10px] font-black text-white uppercase mb-1">
                                            <span>Nível de Rotatividade</span>
                                            <span className="text-emerald-400">84.5%</span>
                                        </div>
                                        <div className="h-1 bg-white/10 overflow-hidden">
                                            <div className="h-full bg-emerald-500 w-[84.5%]" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] font-black text-white uppercase mb-1">
                                            <span>Ruptura de Stock</span>
                                            <span className="text-red-400">03.1%</span>
                                        </div>
                                        <div className="h-1 bg-white/10 overflow-hidden">
                                            <div className="h-full bg-red-500 w-[3.1%]" />
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <button className="w-full py-2 bg-white/5 border border-white/10 text-[9px] font-black text-white uppercase hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                                            Exportar Relatório Mensal <ArrowUpRight size={12} />
                                        </button>
                                    </div>
                                </div>
                                <Zap size={80} className="absolute -bottom-4 -right-4 text-white/5 -rotate-12" />
                            </div>

                            <div className="bg-white border border-[#C8D1D9] p-4 shadow-sm">
                                <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                                    <LayoutGrid size={14} className="text-[#005FB8]" /> Ações de Sistema
                                </h4>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { label: 'Gerar Inventário Cego', icon: ClipboardList },
                                        { label: 'Reajuste Global de Preços', icon: TrendingUp },
                                        { label: 'Configurar Alertas SKU', icon: Plus }
                                    ].map((btn, i) => (
                                        <button key={i} className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 text-[9px] font-black text-slate-700 uppercase hover:bg-[#003366] hover:text-white hover:border-[#003366] transition-all group">
                                            {btn.label} <btn.icon size={12} className="opacity-40 group-hover:opacity-100" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Terminal Status Bar */}
            <div className="h-8 bg-[#E1E6EB] border-t border-[#C8D1D9] flex items-center px-4 gap-6 shrink-0 shadow-inner">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">SCM_CONSOLE_V2: ONLINE</span>
                </div>
                <div className="flex gap-4 border-l border-slate-300 pl-4">
                    <span className="text-[9px] text-[#003366] font-black uppercase italic tracking-tighter">DATASET_STABILITY: 100%</span>
                </div>
                <div className="ml-auto text-[9px] font-black text-slate-400 uppercase tracking-tighter flex items-center gap-2">
                    <History size={11} /> LAST_SYNC: {new Date().toLocaleTimeString()}
                </div>
            </div>

            <style jsx global>{`
                @keyframes cardSlideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: cardSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}</style>
        </div>
    );
}
