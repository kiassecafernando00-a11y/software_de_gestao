'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Target,
    Plus,
    Trash2,
    Search,
    ArrowLeft,
    RefreshCw,
    Info,
    LayoutGrid,
    ChevronRight,
    Building2,
    Activity,
    PieChart,
    Zap,
    X,
    ShieldCheck,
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
    StatusBadge,
    FormField,
    ERPInput,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

interface CostCenter {
    id: string;
    code: string;
    name: string;
    description: string | null;
    isActive: boolean;
}

export default function CentrosCustoPage() {
    const router = useRouter();
    const [centers, setCenters] = useState<CostCenter[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ code: '', name: '', description: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/accounting/cost-centers');
            const data = await res.json();
            setCenters(Array.isArray(data) ? data : []);
        } catch { toast.error('Erro ao carregar centros de custo'); }
        finally { setLoading(false); }
    };

    const createCenter = async () => {
        if (!form.code || !form.name) return toast.error('Código e designação são obrigatórios.');
        setSaving(true);
        try {
            const res = await fetch('/api/accounting/cost-centers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            toast.success('Centro de custo criado!');
            setShowForm(false);
            setForm({ code: '', name: '', description: '' });
            fetchData();
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setSaving(false);
        }
    };

    const deleteCenter = async (id: string, name: string) => {
        if (!window.confirm(`Eliminar o centro de custo "${name}"?`)) return;
        try {
            const res = await fetch(`/api/accounting/cost-centers?id=${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            toast.success('Centro de custo eliminado.');
            fetchData();
        } catch { toast.error('Erro ao eliminar'); }
    };

    const filtered = centers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Target}
                title="Centros de Responsabilidade & Custos"
                subtitle="Matriz de Custos Analíticos por Projeto e Unidade Operacional"
                breadcrumb={['Módulos', 'Contabilidade', 'Centros de Custo']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchData}
                loading={loading}
                statusText={loading ? "LENDO MATRIZ..." : "CENTROS ACTIVOS"}
                statusOk={!loading}
            >
                <ActionButton
                    icon={showForm ? X : Plus}
                    label={showForm ? "Cancelar" : "Novo Centro"}
                    variant={showForm ? "secondary" : "primary"}
                    onClick={() => setShowForm(!showForm)}
                />
            </ContextHeader>

            {/* Stats Summary Premium v3 */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="CENTROS MAPEADOS"
                    value={centers.length.toString()}
                    icon={LayoutGrid}
                    highlight
                />
                <KPIItem
                    label="FLUXO OPERACIONAL"
                    value={centers.filter(c => c.isActive).length.toString()}
                    icon={Activity}
                    trend="up"
                    trendValue="ACTIVO"
                />
                <KPIItem
                    label="UNIDADES DE REPORTE"
                    value={centers.length.toString()}
                    icon={Building2}
                />
                <KPIItem
                    label="EFICIÊNCIA ANALÍTICA"
                    value="100%"
                    icon={Zap}
                    trend="neutral"
                    trendValue="OPTIMIZADO"
                />
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Procurar por código ou designação..."
                totalRecords={filtered.length}
            >
                <ActionButton icon={RefreshCw} label="Revalidar Matriz" variant="secondary" onClick={fetchData} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1400px] mx-auto pb-20">
                    {showForm && (
                        <div className="bg-white border border-[#003366] p-8 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500 mb-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <Target size={120} />
                            </div>
                            <SectionHeader
                                icon={LayoutGrid}
                                title="Registo de Centro de Custo"
                                subtitle="Defina a estrutura para distribuição de gastos corporativos"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
                                <FormField label="Código de Identificação (MNEMÓNICA)" required>
                                    <ERPInput
                                        placeholder="Ex: CC-MARK-26"
                                        value={form.code}
                                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                                        className="font-mono font-black text-[#003366] bg-slate-50 uppercase tracking-widest"
                                    />
                                </FormField>
                                <FormField label="Designação Corporativa" required>
                                    <ERPInput
                                        placeholder="Ex: DEPARTAMENTO DE MARKETING"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="bg-slate-50 uppercase font-bold"
                                    />
                                </FormField>
                                <FormField label="Directrizes & Objectivos de Custos" className="md:col-span-2">
                                    <ERPTextarea
                                        placeholder="Especifique a finalidade analítica deste centro para fins de auditoria..."
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        rows={3}
                                        className="bg-slate-50"
                                    />
                                </FormField>
                            </div>

                            <div className="flex gap-4 justify-end mt-10 border-t border-slate-100 pt-8">
                                <ActionButton label="Descartar" variant="secondary" onClick={() => setShowForm(false)} />
                                <ActionButton
                                    icon={ShieldCheck}
                                    label={saving ? "EXECUTANDO REGISTO..." : "VALIDAR E SALVAR"}
                                    variant="primary"
                                    onClick={createCenter}
                                    disabled={saving}
                                />
                            </div>
                        </div>
                    )}

                    <ERPTable
                        headers={['ID / CÓDIGO', 'DESIGNAÇÃO ANALÍTICA', 'DESCRIÇÃO OPERACIONAL', 'ESTADO', 'AÇÕES']}
                        loading={loading}
                    >
                        {filtered.length > 0 ? filtered.map((c, idx) => (
                            <tr key={c.id} className="group hover:bg-blue-50/30 border-b border-slate-50 last:border-0 transition-all">
                                <td className="px-6 py-4 border-r border-slate-50 w-48">
                                    <span className="px-3 py-1.5 bg-[#003366] text-white font-mono text-[12px] font-black border border-[#003366] uppercase tracking-widest shadow-sm">
                                        {c.code}
                                    </span>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#003366]"></div>
                                        <span className="font-black text-slate-800 uppercase text-[12px] tracking-tight group-hover:text-[#003366] transition-colors">
                                            {c.name}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50">
                                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                        {c.description || 'SEM NOTAS ANALÍTICAS'}
                                    </p>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-44">
                                    <StatusBadge
                                        status={c.isActive ? 'success' : 'info'}
                                        label={c.isActive ? 'OPERACIONAL' : 'SUSPENSO'}
                                    />
                                </td>
                                <td className="px-6 py-4 text-center w-24">
                                    <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => deleteCenter(c.id, c.name)}
                                            className="p-2.5 text-slate-400 hover:text-white hover:bg-rose-600 border border-slate-100 hover:border-rose-600 transition-all shadow-sm"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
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
                                            <h4 className="text-[14px] font-black uppercase tracking-[0.3em] text-slate-400">Matriz Analítica Vazia</h4>
                                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Ajuste os filtros ou crie um novo centro de custo</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </ERPTable>

                    {/* Feedback Footer */}
                    <div className="mt-8 flex items-center justify-between bg-slate-100/50 p-6 border border-slate-200 border-dashed">
                        <div className="flex items-center gap-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">
                            <Info size={16} className="text-[#003366]" />
                            <span>Contabilidade Analítica: A integração dos centros de custo com o Diário Geral é automática.</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={14} className="text-emerald-500" />
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Consistência Integrada</span>
                        </div>
                    </div>
                </div>
            </div>
        </ERPPageWrapper>
    );
}
