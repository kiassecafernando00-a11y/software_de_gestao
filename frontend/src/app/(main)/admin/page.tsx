'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Building2, BarChart, UserCog, ShieldCheck, Shield, Settings,
    ChevronRight, RefreshCw, Activity, Lock, Zap, Database
} from 'lucide-react';
import { ContextHeader, FilterBar, ActionButton, ModuleCard, ERPTable, StatusBadge } from '@/components/ui/ERPPageWrapper';

export default function AdminDesktopPage() {
    const router = useRouter();
    const [status, setStatus] = useState({ status: 'SINC_OK', message: 'Serviços em conformidade' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/status')
            .then(res => res.json())
            .then(data => setStatus({ status: data.status || 'ONLINE', message: data.message || '' }))
            .catch(() => setStatus({ status: 'ERROR', message: 'Erro de conexão' }))
            .finally(() => setLoading(false));
    }, []);

    const navItems = [
        { icon: Building2, title: 'Gestão de Filiais', subtitle: 'Estrutura Multi-Empresarial', badge: 'FILIAIS', href: '/filiais', color: '#003366' },
        { icon: BarChart, title: 'Relatórios Master', subtitle: 'BI & Analytics Global', badge: 'BI', href: '/relatorios', color: '#1d4ed8' },
        { icon: UserCog, title: 'Utilizadores & ACL', subtitle: 'Controlo de Acesso e Perfis', badge: 'ACL', href: '/admin/users', color: '#065f46' },
        { icon: ShieldCheck, title: 'Certification AGT', subtitle: 'Compliance e Assinaturas', badge: 'AGT', href: '/admin/agt', color: '#92400e' },
        { icon: Shield, title: 'Segurança & Logs', subtitle: 'Audit Trail de Operações', badge: 'AUDIT', href: '/admin/seguranca', color: '#7f1d1d' },
        { icon: Settings, title: 'Configurações', subtitle: 'Parâmetros de Aplicação', badge: 'CONFIG', href: '/configuracoes', color: '#374151' },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Lock}
                title="Consola de Administração Central"
                subtitle="Root Domain Access | Conectividade: IP.SECURE.TRANSIT"
                breadcrumb={['Sistema', 'Monitorização', 'Logs']}
                statusText={loading ? 'Sincronizando...' : status.status}
                statusOk={status.status !== 'ERROR'}
                onRefresh={() => window.location.reload()}
                loading={loading}
            />

            <FilterBar totalRecords={navItems.length} onSearchChange={() => { }}>
                <ActionButton icon={RefreshCw} label="Reiniciar Core" variant="danger" />
                <ActionButton icon={Database} label="Backup Estrutural" variant="secondary" />
                <ActionButton icon={Zap} label="Optimizar Base" variant="primary" />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2 mb-3">
                    {navItems.map((item) => (
                        <ModuleCard
                            key={item.href}
                            icon={item.icon}
                            title={item.title}
                            subtitle={item.subtitle}
                            badge={item.badge}
                            color={item.color}
                            onClick={() => router.push(item.href)}
                        />
                    ))}
                </div>

                <div className="grid grid-cols-12 gap-3 items-start">
                    {/* Alertas de Segurança Table */}
                    <div className="col-span-8">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-[#C8D1D9]">
                                <h4 className="text-[9px] font-black text-slate-700 uppercase flex items-center gap-2 tracking-[0.1em]">
                                    <Zap size={13} className="text-amber-500 fill-amber-500/20" /> Monitor de Alertas de Segurança (Real-Time)
                                </h4>
                                <span className="text-[8px] font-bold text-slate-400 italic uppercase">Logstream: Ativo</span>
                            </div>
                            <ERPTable
                                headers={['Evento / Operação', 'Ponto de Origem', 'Estado Audit', 'Timestamp']}
                                headerColor="bg-[#003366]"
                            >
                                {[1, 2, 3, 4, 5, 6].map((_, i) => (
                                    <tr key={i} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                        <td className="px-3 py-2">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-800 text-[10px]">AUTH_GATEWAY_SUCCESS</span>
                                                <span className="text-[8.5px] text-slate-400 font-bold uppercase">Utilizador: admin_system_{100 + i}</span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 font-mono text-[9.5px] text-slate-500">192.168.10.{i * 5 + 10}</td>
                                        <td className="px-3 py-2">
                                            <StatusBadge status="success" label="Validado" />
                                        </td>
                                        <td className="px-3 py-2 text-right">
                                            <span className="text-[9.5px] font-black text-slate-400">Há {i * 12}m</span>
                                        </td>
                                    </tr>
                                ))}
                            </ERPTable>
                        </div>
                    </div>

                    {/* Side Widgets */}
                    <div className="col-span-4 space-y-3">
                        <section className="bg-white border border-[#C8D1D9] p-4 shadow-sm relative overflow-hidden group">
                            <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-between">
                                Integridade de Dados
                                <Activity size={12} className="text-emerald-500" />
                            </h4>
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black text-slate-700 uppercase">Base de Dados (SQL/OData)</span>
                                        <span className="text-[8.5px] text-emerald-600 font-black">98.4%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-100 border border-slate-200">
                                        <div className="h-full bg-[#003366] w-[98%] transition-all group-hover:w-[99%]" />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black text-slate-700 uppercase">Storage Cluster (AWS/S3)</span>
                                        <span className="text-[8.5px] text-amber-600 font-black">2.4 GB / 10 GB</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-100 border border-slate-200">
                                        <div className="h-full bg-amber-500 w-[24%]" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-gradient-to-br from-[#003366] to-[#001f3f] text-white p-5 relative overflow-hidden shadow-lg border-l-4 border-[#ff9900]">
                            <div className="relative z-10">
                                <h4 className="text-[8px] font-black text-blue-300 uppercase tracking-[0.2em] mb-1">Cloud Synchronization</h4>
                                <h2 className="text-sm font-black uppercase tracking-tight mb-1">Cópia de Segurança</h2>
                                <p className="text-[9px] text-blue-100/70 font-bold leading-tight uppercase mb-4">Replicação atitva em servidor geográfico redundante.</p>
                                <button className="px-4 py-2 bg-white text-[#003366] text-[9.5px] font-black uppercase tracking-widest hover:bg-[#ff9900] hover:text-white transition-all shadow-md">
                                    SINCRONIZAÇÃO FORÇADA
                                </button>
                            </div>
                            <Database size={100} className="absolute -bottom-6 -right-6 text-white/5 rotate-12" />
                        </section>
                    </div>
                </div>
            </div>

            {/* StatusBar Integrada ao Dashboard */}
            <div className="h-8 border-t border-[#C8D1D9] bg-[#E1E6EB] flex items-center px-4 gap-6 shrink-0 shadow-inner">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">SISTEMA_OPERACIONAL: ONLINE</span>
                </div>
                <div className="h-4 w-px bg-slate-300" />
                <div className="flex gap-4">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">UPTIME: 456H 12M</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">KERN_VER: 5.12.0-WISEBAT</span>
                </div>
                <div className="ml-auto">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter italic">Licença: CORPORATE_MASTER_UNLIMITED</span>
                </div>
            </div>
        </div>
    );
}
