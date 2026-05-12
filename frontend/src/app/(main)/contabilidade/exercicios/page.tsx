'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Calendar,
    Plus,
    ChevronDown,
    ChevronRight,
    CheckCircle,
    Circle,
    Lock,
    Unlock,
    Trash2,
    AlertTriangle,
    ArrowLeft,
    RefreshCw,
    History,
    ShieldCheck,
    Clock,
    LayoutGrid,
    Zap,
    Archive,
    Search,
    X,
    FolderOpen,
    ShieldAlert,
    CheckCircle2
} from 'lucide-react';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    KPIItem,
    ActionButton,
    SectionHeader,
    StatusBadge,
    FormField,
    ERPInput,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

interface Period {
    id: string;
    month: number;
    name: string;
    status: string;
    startDate: string;
    endDate: string;
}

interface FiscalYear {
    id: string;
    year: number;
    status: string;
    startDate: string;
    endDate: string;
    notes: string | null;
    periods: Period[];
}

const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function ExerciciosPage() {
    const router = useRouter();
    const [fiscalYears, setFiscalYears] = useState<FiscalYear[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ year: new Date().getFullYear() + 1, notes: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/accounting/fiscal-years');
            const data = await res.json();
            const fyList = Array.isArray(data) ? data : [];
            setFiscalYears(fyList);
            if (fyList.length > 0 && !expanded) {
                setExpanded(fyList[0].id);
            }
        } catch { toast.error('Erro ao carregar exercícios'); }
        finally { setLoading(false); }
    };

    const createFiscalYear = async () => {
        setSaving(true);
        try {
            const year = form.year;
            const res = await fetch('/api/accounting/fiscal-years', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    year,
                    startDate: `${year}-01-01`,
                    endDate: `${year}-12-31`,
                    notes: form.notes
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Erro ao criar');
            }
            toast.success(`Exercício ${year} criado com sucesso!`);
            setShowForm(false);
            fetchData();
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setSaving(false);
        }
    };

    const togglePeriod = async (fyId: string, periodId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
        try {
            const res = await fetch(`/api/accounting/fiscal-years/${fyId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ periodId, periodStatus: newStatus })
            });
            if (!res.ok) throw new Error('Erro ao actualizar período');
            toast.success(`Período ${newStatus === 'CLOSED' ? 'fechado' : 'reaberto'}!`);
            fetchData();
        } catch (e: any) { toast.error(e.message); }
    };

    const toggleFiscalYear = async (fy: FiscalYear) => {
        const newStatus = fy.status === 'OPEN' ? 'CLOSED' : 'OPEN';
        try {
            const res = await fetch(`/api/accounting/fiscal-years/${fy.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (!res.ok) throw new Error();
            toast.success(`Exercício ${fy.year} ${newStatus === 'CLOSED' ? 'fechado' : 'reaberto'}!`);
            fetchData();
        } catch { toast.error('Erro ao actualizar exercício'); }
    };

    const totalOpenPeriods = fiscalYears.reduce((acc, fy) => acc + fy.periods.filter(p => p.status === 'OPEN').length, 0);

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Calendar}
                title="Gestão de Exercícios Sociais"
                subtitle="Administração de Ciclos Fiscais e Encerramentos Mensais"
                breadcrumb={['Módulos', 'Contabilidade', 'Exercícios']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchData}
                loading={loading}
                statusText={loading ? "SINC..." : "OPERACIONAL"}
                statusOk={!loading}
            >
                <ActionButton
                    icon={showForm ? X : Plus}
                    label={showForm ? "Cancelar" : "Novo Exercício"}
                    variant={showForm ? "secondary" : "primary"}
                    onClick={() => setShowForm(!showForm)}
                />
            </ContextHeader>

            {/* Stats Summary Premium v3 */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="EXERCÍCIOS ACTIVOS"
                    value={fiscalYears.filter(fy => fy.status === 'OPEN').length.toString()}
                    icon={ShieldCheck}
                    highlight
                />
                <KPIItem
                    label="PERÍODOS EM ABERTO"
                    value={totalOpenPeriods.toString()}
                    icon={Clock}
                    trend="up"
                    trendValue="AUDITÁVEL"
                />
                <KPIItem
                    label="HISTÓRICO DE ANOS"
                    value={fiscalYears.length.toString()}
                    icon={History}
                />
                <KPIItem
                    label="CONFORMIDADE AGT"
                    value="100%"
                    icon={Zap}
                    trend="neutral"
                    trendValue="VALIDADO"
                />
            </div>

            <FilterBar totalRecords={fiscalYears.length}>
                <div className="flex items-center gap-4 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mr-6">
                    <ShieldAlert size={14} className="text-amber-500" />
                    <span>Atenção: O encerramento de exercícios é irreversível sem autorização nível 3.</span>
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1400px] mx-auto pb-20">
                    {showForm && (
                        <div className="bg-white border border-[#C8D1D9] p-8 shadow-xl animate-in fade-in slide-in-from-top-4 duration-500 mb-10 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-[#003366]"></div>
                            <SectionHeader
                                icon={Calendar}
                                title="Configuração de Novo Exercício Fiscal"
                                subtitle="Inicie um novo ciclo de reporte e lançamentos contabilísticos"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
                                <FormField label="Ano Calendário (YYYY)" required>
                                    <ERPInput
                                        type="number"
                                        placeholder="ex: 2026"
                                        value={form.year}
                                        onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                                        className="text-2xl font-black text-[#003366] tracking-tight bg-slate-50"
                                    />
                                </FormField>
                                <FormField label="Directrizes / Notas de Abertura" className="md:col-span-2">
                                    <ERPInput
                                        placeholder="Descreva o propósito ou particularidades deste exercício..."
                                        value={form.notes}
                                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                        className="bg-slate-50"
                                    />
                                </FormField>
                            </div>

                            <div className="flex gap-4 justify-end mt-10 border-t border-slate-100 pt-8">
                                <ActionButton label="Descartar" variant="secondary" onClick={() => setShowForm(false)} />
                                <ActionButton
                                    icon={ShieldCheck}
                                    label={saving ? "CONFIGURANDO CICLO..." : "EXECUTAR ABERTURA FISCAL"}
                                    variant="primary"
                                    onClick={createFiscalYear}
                                    disabled={saving}
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        {loading && fiscalYears.length === 0 ? (
                            <div className="py-20 text-center">
                                <RefreshCw className="animate-spin text-slate-200 mx-auto mb-4" size={48} />
                                <p className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-400">Sincronizando Histórico Fiscal...</p>
                            </div>
                        ) : fiscalYears.length === 0 ? (
                            <div className="py-32 text-center border-2 border-dashed border-slate-200 bg-white">
                                <Archive size={64} className="mx-auto text-slate-100 mb-6" />
                                <h4 className="text-[14px] font-black uppercase tracking-[0.2em] text-slate-400">Repositório Sem Registros</h4>
                                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-2">Nenhum exercício fiscal foi configurado no sistema</p>
                            </div>
                        ) : (
                            fiscalYears.map((fy) => {
                                const isOpen = fy.status === 'OPEN';
                                const isExpanded = expanded === fy.id;

                                return (
                                    <div key={fy.id} className={`bg-white border transition-all duration-500 overflow-hidden ${isExpanded ? 'border-[#003366] ring-1 ring-[#003366]/20 shadow-2xl scale-[1.005] z-10' : 'border-[#C8D1D9] hover:border-slate-400 shadow-sm'}`}>
                                        <div
                                            onClick={() => setExpanded(isExpanded ? null : fy.id)}
                                            className={`p-6 flex items-center gap-8 cursor-pointer relative ${isExpanded ? 'bg-slate-50/80 border-b border-slate-100' : 'bg-white'}`}
                                        >
                                            <div className={`w-20 h-20 flex items-center justify-center border ${isOpen ? 'border-[#003366] bg-[#003366] text-white shadow-lg' : 'border-slate-200 bg-slate-50 text-slate-400 shadow-inner'}`}>
                                                <div className="flex flex-col items-center">
                                                    <Calendar size={24} strokeWidth={2.5} />
                                                    <span className="text-[10px] font-black mt-1 leading-none">{fy.year}</span>
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-center gap-5">
                                                    <h3 className="text-2xl font-black text-[#003366] tracking-tighter uppercase">Exercício Social {fy.year}</h3>
                                                    <StatusBadge
                                                        status={isOpen ? 'success' : 'danger'}
                                                        label={isOpen ? 'ESTADO: ACTIVO' : 'ESTADO: ENCERRADO'}
                                                    />
                                                </div>
                                                <div className="flex items-center gap-8 mt-2">
                                                    <div className="flex items-center gap-2.5">
                                                        <Clock size={14} className={isOpen ? 'text-emerald-500' : 'text-slate-300'} />
                                                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-tight">
                                                            {fy.periods.filter(p => p.status === 'OPEN').length} Períodos Auditáveis
                                                        </span>
                                                    </div>
                                                    {fy.notes && (
                                                        <div className="flex items-center gap-2 max-w-lg">
                                                            <div className="w-1 h-3 bg-slate-200"></div>
                                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest truncate">
                                                                "{fy.notes}"
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); toggleFiscalYear(fy); }}
                                                    className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest border transition-all shadow-sm ${isOpen
                                                        ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-600 hover:text-white'
                                                        : 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                                                        }`}
                                                >
                                                    {isOpen ? 'Encerrar Ano' : 'Reactivar Ano'}
                                                </button>
                                                <div className="p-2 bg-slate-50 border border-slate-100 group-hover:bg-white text-slate-300">
                                                    <ChevronRight
                                                        size={20}
                                                        className={`transition-transform duration-500 ${isExpanded ? 'rotate-90 text-[#003366]' : ''}`}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="bg-white p-10 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5 animate-in slide-in-from-top-6 duration-500">
                                                {fy.periods.map((period) => {
                                                    const isPOpen = period.status === 'OPEN';
                                                    return (
                                                        <div
                                                            key={period.id}
                                                            onClick={() => fy.status === 'OPEN' && togglePeriod(fy.id, period.id, period.status)}
                                                            className={`p-5 border group relative transition-all duration-300 ${isPOpen
                                                                ? 'border-emerald-200 bg-emerald-50/20 hover:border-emerald-600 hover:bg-emerald-50 shadow-sm'
                                                                : 'border-slate-100 bg-slate-50/30 hover:border-[#003366] hover:bg-slate-50 opacity-80'
                                                                } ${fy.status === 'OPEN' ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                                                        >
                                                            <div className="flex justify-between items-start mb-6">
                                                                <span className="text-[10px] font-black text-slate-300 font-mono italic">#{period.month.toString().padStart(2, '0')}</span>
                                                                {isPOpen ? (
                                                                    <div className="flex items-center gap-1.5 animate-pulse">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                                        <span className="text-[8px] font-black text-emerald-600 tracking-widest">LIVE</span>
                                                                    </div>
                                                                ) : (
                                                                    <Lock size={12} className="text-slate-300" />
                                                                )}
                                                            </div>
                                                            <h4 className={`text-[13px] font-black uppercase tracking-tight mb-1 ${isPOpen ? 'text-emerald-900' : 'text-slate-400'}`}>
                                                                {MONTH_NAMES[period.month - 1]}
                                                            </h4>
                                                            <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPOpen ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                                {isPOpen ? 'Aberta' : 'Fechada'}
                                                            </div>

                                                            {fy.status === 'OPEN' && (
                                                                <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center border-t border-current/10 pt-3">
                                                                    <span className="text-[8px] font-black uppercase tracking-widest">Alterar Porta</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </ERPPageWrapper>
    );
}
