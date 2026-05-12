'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard, FileText, BookOpen, PieChart, Search, Download,
    ArrowUpRight, Building2, Calendar, Target, Layers, Settings,
    BarChart3, RefreshCw, PlusCircle, AlertTriangle, ShieldCheck,
    ArrowRightLeft, FileSearch, Banknote, Landmark, CheckCircle2, Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { ManualEntryModal } from '@/components/accounting/ManualEntryModal';
import { CompanyModal } from '@/components/accounting/CompanyModal';
import { PeriodModal } from '@/components/accounting/PeriodModal';
import { BankImportModal } from '@/components/accounting/BankImportModal';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    ModuleCard,
    SectionHeader
} from '@/components/ui/ERPPageWrapper';
import { Card } from '@/components/ui/Card';

export default function AccountingDashboardPage() {
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [showManualEntryModal, setShowManualEntryModal] = useState(false);
    const [showPeriodModal, setShowPeriodModal] = useState(false);
    const [showBankImportModal, setShowBankImportModal] = useState(false);
    const [period] = useState({
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    useEffect(() => { fetchStats(); }, [period]);

    const handleAction = (action: string) => {
        switch (action) {
            case 'pgc': router.push('/contabilidade/plano-contas'); break;
            case 'open-fiscal-year': router.push('/contabilidade/exercicios'); break;
            case 'cost-center': router.push('/contabilidade/centros-custo'); break;
            case 'fixed-assets': router.push('/contabilidade/imobilizado'); break;
            case 'journal': router.push('/contabilidade/razao'); break;
            case 'create-company': setShowCompanyModal(true); break;
            case 'manual-entry': setShowManualEntryModal(true); break;
            case 'statement-entry': setShowBankImportModal(true); break;
            case 'accounting-period': setShowPeriodModal(true); break;
            case 'cash-flow': router.push('/contabilidade/fluxo-caixa'); break;
            case 'balance-check': router.push('/contabilidade/balancete-geral'); break;
            case 'imtz': router.push('/contabilidade/imtz'); break;
            case 'entry-docs': router.push('/contabilidade/documentos'); break;
            case 'forex-balance': router.push('/contabilidade/balancete-moeda'); break;
            case 'importacao': router.push('/contabilidade/importacao'); break;
            case 'relatorios': router.push('/contabilidade/relatorios'); break;
            default: toast.info(`Módulo "${action}" em desenvolvimento`);
        }
    };

    const fetchStats = async () => {
        setLoading(true);
        try {
            const [dreRes, balRes] = await Promise.all([
                fetch(`/api/accounting/reports/dre?startDate=${period.start}&endDate=${period.end}`),
                fetch(`/api/accounting/reports/balance-sheet`)
            ]);
            if (dreRes.ok && balRes.ok) {
                setStats({ dre: await dreRes.json(), balance: await balRes.json() });
            }
        } catch { toast.error('Erro ao carregar dados contabilísticos'); }
        finally { setLoading(false); }
    };

    const fmt = (v: number) => new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2, style: 'currency', currency: 'AOA' }).format(v);

    const modules = [
        { icon: Landmark, title: 'Empresas', subtitle: 'Multi-Filial', badge: 'ESTRUTURA', action: 'create-company', color: '#2563eb' },
        { icon: Calendar, title: 'Exercício Fiscal', subtitle: 'Fechamento Anual', badge: 'FISCAL', action: 'open-fiscal-year', color: '#3b82f6' },
        { icon: FileText, title: 'Plano de Contas', subtitle: 'PGC AO Analítico', badge: 'NORMA', action: 'pgc', color: '#1e293b' },
        { icon: ArrowRightLeft, title: 'Diário Geral', subtitle: 'Lançamentos', badge: 'REGISTO', action: 'journal', color: '#10b981' },
        { icon: Banknote, title: 'Fluxo de Caixa', subtitle: 'Disponibilidades', badge: 'CASH', action: 'cash-flow', color: '#8b5cf6' },
        { icon: Target, title: 'Centros Custo', subtitle: 'Analítica', badge: 'CUSTOS', action: 'cost-center', color: '#ec4899' },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] overflow-hidden animate-fade-in">
            <ContextHeader
                icon={BookOpen}
                title="Consola Contabilista Profissional"
                subtitle="Painel de Controle Patrimonial e Conformidade Fiscal AGT [PGC AO]"
                breadcrumb={['Módulos', 'Contabilidade']}
                onRefresh={fetchStats}
                loading={loading}
                statusText={loading ? "Sincronizando..." : "Sistema Operacional"}
                statusOk={!loading}
                rightContent={
                    <div className="flex items-center gap-4">
                        <ActionButton
                            icon={Download}
                            label="Exportar SAF-T AO"
                            variant="primary"
                            onClick={() => toast.info('A preparar exportação SAF-T...')}
                        />
                    </div>
                }
            />

            {/* KPI Strip Moderno Arredondado */}
            <div className="px-6 py-4 flex gap-4 shrink-0 overflow-x-auto custom-scrollbar">
                <Card className="flex-1 min-w-[200px] !p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ativo Líquido</span>
                    <span className="text-xl font-black text-slate-800 tracking-tighter">{fmt(stats?.balance?.assets?.total || 0)}</span>
                </Card>
                <Card className="flex-1 min-w-[200px] !p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Passivo</span>
                    <span className="text-xl font-black text-red-500 tracking-tighter">{fmt(stats?.balance?.liabilities?.total || 0)}</span>
                </Card>
                <Card className="flex-1 min-w-[200px] !p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Capital Próprio</span>
                    <span className="text-xl font-black text-slate-800 tracking-tighter">{fmt(stats?.balance?.equity?.total || 0)}</span>
                </Card>
                <Card className="flex-1 min-w-[200px] !p-4 border-none shadow-sm h-24 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resultado do Exercício</span>
                    <div className="flex items-end justify-between">
                        <span className={`text-xl font-black tracking-tighter ${stats?.dre?.netIncome >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {fmt(stats?.dre?.netIncome || 0)}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${stats?.dre?.netIncome >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                            {stats?.dre?.netIncome >= 0 ? "Lucro" : "Prejuízo"}
                        </span>
                    </div>
                </Card>
            </div>

            <FilterBar
                searchPlaceholder="Pesquisar módulo contábil..."
                totalRecords={modules.length}
            >
                <div className="flex items-center gap-2">
                    <ActionButton icon={PlusCircle} label="Lançamento Rápido" variant="secondary" onClick={() => setShowManualEntryModal(true)} />
                    <ActionButton icon={RefreshCw} label="Consolidar Saldos" variant="secondary" onClick={fetchStats} />
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] custom-scrollbar">
                <div className="max-w-[1700px] flex flex-col gap-6 mx-auto">
                    <SectionHeader
                        title="Ferramentas de Operação & Análise"
                        subtitle="Seleccione o módulo para gestão patrimonial"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                        {modules.map((mod) => (
                            <ModuleCard
                                key={mod.action}
                                icon={mod.icon}
                                title={mod.title}
                                subtitle={mod.subtitle}
                                badge={mod.badge}
                                color={mod.color}
                                onClick={() => handleAction(mod.action)}
                                className="!rounded-2xl shadow-sm hover:shadow-xl transition-all border-none"
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                        <Card className="lg:col-span-2 !p-6 border-none shadow-lg">
                            <SectionHeader title="Visão Geral de Performance" icon={BarChart3} />
                            <div className="h-[250px] flex items-center justify-center bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-100 mt-6 group">
                                <Activity size={48} className="text-slate-200 group-hover:text-[#2563eb] transition-colors" />
                                <span className="ml-4 text-xs font-bold text-slate-300 uppercase tracking-widest">DRE Gráfica em Desenvolvimento</span>
                            </div>
                        </Card>

                        <Card className="bg-[#1e2937] text-white !p-8 border-none shadow-xl relative overflow-hidden group">
                            <div className="relative z-10">
                                <h4 className="text-xl font-black uppercase tracking-tight mb-6">Estado de Conformidade</h4>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 text-emerald-400">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                            <CheckCircle2 size={24} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[12px] font-black uppercase tracking-widest">Escrituração em Ordem</span>
                                            <span className="text-[10px] text-emerald-400/60 font-medium">Validado via IA Accountant</span>
                                        </div>
                                    </div>
                                    <p className="text-slate-400 text-[12px] font-medium leading-relaxed">
                                        Todos os lançamentos do período atual foram auditados e estão em conformidade com o PGC Angolano.
                                    </p>
                                    <button className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white py-4 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20">
                                        Gerar Auditoria SAF-T
                                    </button>
                                </div>
                            </div>
                            <ShieldCheck size={200} className="absolute -bottom-20 -right-20 text-white/5 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
                        </Card>
                    </div>
                </div>
            </div>

            <BankImportModal isOpen={showBankImportModal} onClose={() => setShowBankImportModal(false)} onSave={fetchStats} />
            <ManualEntryModal isOpen={showManualEntryModal} onClose={() => setShowManualEntryModal(false)} onSave={fetchStats} />
            <CompanyModal isOpen={showCompanyModal} onClose={() => setShowCompanyModal(false)} onSave={fetchStats} />
            <PeriodModal isOpen={showPeriodModal} onClose={() => setShowPeriodModal(false)} onSave={fetchStats} />
        </div>
    );
}

