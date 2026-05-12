'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users,
    Clock,
    Timer,
    ClipboardList,
    Calendar,
    Star,
    FileText,
    Briefcase,
    BarChart3,
    History as HistoryIcon,
    AlertCircle,
    TrendingUp,
    CheckCircle2
} from 'lucide-react';
import {
    ContextHeader,
    ModuleCard,
    SectionHeader,
    ActionButton
} from '@/components/ui/ERPPageWrapper';
import { Card } from '@/components/ui/Card';

export default function RHDashboardPage() {
    const router = useRouter();
    const [stats, setStats] = useState({ activeCount: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/rh/hub-stats')
            .then(res => res.json())
            .then(setStats)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const navItems = [
        { title: 'Quadro Pessoal', icon: Users, href: '/rh/funcionarios', desc: 'Gestão de Staff', color: '#2563eb' },
        { title: 'Assiduidade', icon: Clock, href: '/rh/ponto', desc: 'Registo Ponto', color: '#10b981' },
        { title: 'Escalas', icon: Timer, href: '/rh/turnos', desc: 'Gestão de Turnos', color: '#f59e0b' },
        { title: 'Vencimentos', icon: ClipboardList, href: '/rh/salarios', desc: 'Folha Pagamento', color: '#3b82f6' },
        { title: 'Férias', icon: Calendar, href: '/rh/ferias', desc: 'Mapa Ausências', color: '#8b5cf6' },
        { title: 'Desempenho', icon: Star, href: '/rh/desempenho', desc: 'KPI Individual', color: '#f97316' },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Briefcase}
                title="Consola de Capital Humano"
                subtitle="Gestão Estratégica, Conformidade Laboral e Processamento de Salários"
                breadcrumb={['Módulos', 'Recursos Humanos']}
                onRefresh={() => window.location.reload()}
                loading={loading}
                statusText={loading ? 'Sincronizando...' : 'Conformidade OK'}
                statusOk={!loading}
            />

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <div className="max-w-[1700px] flex flex-col gap-6 mx-auto">

                    {/* KPI Strip Premium Cloud */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="!p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efectivo Ativo</span>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-black text-slate-800 tracking-tighter">{stats.activeCount || '...'}</span>
                                <span className="text-[9px] text-slate-400 font-bold uppercase">Colaboradores</span>
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Alertas de Contrato</span>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-black text-amber-500 tracking-tighter">3</span>
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-bold uppercase">Urgente</span>
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Férias Pendentes</span>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-black text-slate-800 tracking-tighter">12</span>
                                <span className="text-[9px] text-slate-400 font-bold uppercase">Pedidos</span>
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Taxa de Rotação</span>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-black text-slate-800 tracking-tighter">2.4%</span>
                                <span className="text-[9px] text-emerald-500 font-bold uppercase">↓ 0.2%</span>
                            </div>
                        </Card>
                    </div>

                    <div className="grid grid-cols-12 gap-6">
                        {/* Módulos de Navegação */}
                        <div className="col-span-12 lg:col-span-9 flex flex-col gap-4">
                            <SectionHeader
                                title="Áreas Operacionais"
                                subtitle="Gestão administrativa e operacional do pessoal"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {navItems.map((item, idx) => (
                                    <ModuleCard
                                        key={idx}
                                        icon={item.icon}
                                        title={item.title}
                                        subtitle={item.desc}
                                        color={item.color}
                                        onClick={() => router.push(item.href)}
                                        className="!rounded-2xl shadow-sm hover:shadow-xl transition-all border-none"
                                    />
                                ))}
                                <button
                                    onClick={() => router.push('/rh/analitico')}
                                    className="group relative overflow-hidden rounded-2xl bg-[#1e2937] p-6 text-white shadow-lg transition-all hover:shadow-2xl flex flex-col justify-between h-[120px]"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="p-2 rounded-xl bg-white/5 transition-colors group-hover:bg-white/10">
                                            <TrendingUp size={20} className="text-blue-400" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-[13px] font-black uppercase tracking-tight">Painel Analítico</h3>
                                        <p className="text-[10px] font-semibold text-slate-400 group-hover:text-white transition-colors">Relatórios e Estratégia</p>
                                    </div>
                                    <TrendingUp size={80} className="absolute -bottom-8 -right-8 opacity-5 group-hover:opacity-10 transition-opacity" />
                                </button>
                            </div>
                        </div>

                        {/* Inteligência e Notificações */}
                        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
                            <Card className="!p-6 border-none shadow-lg">
                                <SectionHeader title="Alertas Críticos" icon={AlertCircle} />
                                <div className="mt-4 space-y-4">
                                    <div className="flex gap-4 items-start p-3 rounded-xl bg-amber-50/50 group cursor-pointer hover:bg-amber-50">
                                        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                                            <AlertCircle size={16} className="text-amber-600" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Salários em Aberto</span>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase">Ciclo de Fevereiro</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 items-start p-3 rounded-xl bg-blue-50/50 group cursor-pointer hover:bg-blue-50">
                                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                                            <FileText size={16} className="text-blue-600" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">IRT 2026</span>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase">Tabelas Actualizadas</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 items-start p-3 rounded-xl bg-emerald-50/50 group cursor-pointer hover:bg-emerald-50">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                                            <CheckCircle2 size={16} className="text-emerald-600" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Selo AGT</span>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase">Válido até Dezembro</span>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <Card className="bg-[#1e2937] text-white !p-8 border-none shadow-xl relative overflow-hidden group min-h-[180px] flex flex-col justify-end">
                                <HistoryIcon size={120} className="absolute -top-10 -right-10 text-white opacity-5 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
                                <div className="relative z-10">
                                    <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">WISEBAT HR MASTER</h4>
                                    <p className="text-[13px] font-black tracking-tight">Certificação e Compliance Laboral</p>
                                    <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-1">
                                        <div className="flex justify-between items-center text-[10px]">
                                            <span className="font-bold opacity-40 uppercase">Posto</span>
                                            <span className="font-black uppercase tracking-tighter">ADMIN-SERVER-01</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px]">
                                            <span className="font-bold opacity-40 uppercase">Licença</span>
                                            <span className="font-black uppercase tracking-tighter text-blue-400">Wisebat Gold</span>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
