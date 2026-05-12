'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Building2,
    Plus,
    Package,
    TrendingDown,
    Calendar,
    Trash2,
    Search,
    ChevronDown,
    ChevronUp,
    ArrowLeft,
    RefreshCw,
    ShieldCheck,
    Info,
    History,
    FileText,
    TrendingUp,
    Scale,
    Landmark,
    Calculator,
    ArrowRight,
    Download
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    ERPTable,
    ERPInput,
    ERPSelect,
    ERPTextarea,
    StatusBadge,
    SectionHeader,
    FormField
} from '@/components/ui/ERPPageWrapper';

interface DepreciationLine {
    period: string;
    amount: number;
    bookValueEnd: number;
    isPosted: boolean;
}

interface FixedAsset {
    id: string;
    code: string | null;
    name: string;
    description: string | null;
    category: string | null;
    purchaseDate: string;
    purchaseValue: number;
    usefulLife: number;
    residualValue: number;
    currentValue: number;
    depreciationMethod: string;
    status: string;
    depreciationLines: DepreciationLine[];
}

const categories = ['Equipamento Informático', 'Veículo', 'Mobiliário', 'Imóvel', 'Máquina', 'Software', 'Outro'];
const methods = [
    { value: 'LINEAR', label: 'Linear (Quotas Constantes)' },
    { value: 'ACCELERATED', label: 'Acelerada' }
];

export default function ImobilizadoPage() {
    const router = useRouter();
    const [assets, setAssets] = useState<FixedAsset[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        code: '', name: '', description: '', category: 'Equipamento Informático',
        purchaseDate: new Date().toISOString().split('T')[0],
        purchaseValue: '', usefulLife: '60', residualValue: '0',
        depreciationMethod: 'LINEAR'
    });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async (showToast = false) => {
        setLoading(true);
        try {
            const res = await fetch('/api/accounting/fixed-assets');
            const data = await res.json();
            setAssets(Array.isArray(data) ? data : []);
            if (showToast) toast.success('Base de ativos atualizada!');
        } catch {
            toast.error('Erro ao carregar activos');
        } finally {
            setLoading(false);
        }
    };

    const createAsset = async () => {
        if (!form.name || !form.purchaseDate || !form.purchaseValue || !form.usefulLife) {
            return toast.error('Preencha todos os campos obrigatórios.');
        }
        setSaving(true);
        try {
            const res = await fetch('/api/accounting/fixed-assets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    purchaseValue: parseFloat(form.purchaseValue),
                    usefulLife: parseInt(form.usefulLife),
                    residualValue: parseFloat(form.residualValue || '0')
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            toast.success('Activo imobilizado cadastrado!');
            setShowForm(false);
            setForm({
                code: '', name: '', description: '', category: 'Equipamento Informático',
                purchaseDate: new Date().toISOString().split('T')[0],
                purchaseValue: '', usefulLife: '60', residualValue: '0',
                depreciationMethod: 'LINEAR'
            });
            fetchData();
        } catch (e: any) {
            toast.error(e.message);
        } finally {
            setSaving(false);
        }
    };

    const fmt = (v: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v);

    const filtered = assets.filter(a =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        (a.code || '').toLowerCase().includes(search.toLowerCase()) ||
        (a.category || '').toLowerCase().includes(search.toLowerCase())
    );

    const totalValue = assets.reduce((s, a) => s + a.currentValue, 0);
    const totalPurchase = assets.reduce((s, a) => s + a.purchaseValue, 0);
    const totalDepreciated = totalPurchase - totalValue;

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in outline-none">
            <ContextHeader
                icon={Building2}
                title="Gestão de Ativos Imobilizados"
                subtitle="Controle de Patrimônio, Amortizações e Reavaliações"
                breadcrumb={['Sistema', 'Contabilidade', 'Imobilizado']}
                onRefresh={() => fetchData(true)}
                loading={loading}
                statusText={loading ? "PROCESSANDO..." : "CERTIFICADO AGT"}
                statusOk={!loading}
            />

            {/* KPI Section */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-x divide-slate-100 shadow-sm">
                <KPIItem
                    label="Investimento Bruto"
                    value={fmt(totalPurchase)}
                    icon={Package}
                    subLabel="Total acumulado em aquisições"
                />
                <KPIItem
                    label="Valor Líquido Atual"
                    value={fmt(totalValue)}
                    highlight
                    icon={Landmark}
                    subLabel="Valor contabilístico remanescente"
                />
                <KPIItem
                    label="Amortização Acumulada"
                    value={fmt(totalDepreciated)}
                    icon={TrendingDown}
                    trend="down"
                    trendValue="Encargos"
                    subLabel="Total de depreciações efetuadas"
                />
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por Ativo, Código ou Categoria..."
                totalRecords={filtered.length}
            >
                <ActionButton icon={Plus} label="Novo Ativo" variant="primary" onClick={() => setShowForm(!showForm)} />
                <ActionButton icon={Download} label="Exportar" variant="secondary" />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-white">
                <div className="max-w-[1400px] mx-auto space-y-6">
                    {showForm && (
                        <div className="border-2 border-[#003366] bg-[#003366]/[0.02] p-8 mb-8">
                            <SectionHeader
                                icon={Plus}
                                title="FICHA DE CADASTRO DE BEM PATRIMONIAL"
                                subtitle="Preencha os dados técnicos e fiscais para integração no mapa de amortizações"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identificação do Ativo</label>
                                    <FormField label="Código de Inventário">
                                        <ERPInput value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="Ex: AT-2026-001" />
                                    </FormField>
                                    <FormField label="Designação Beneficiária *" required>
                                        <ERPInput value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Servidor Dell PowerEdge" />
                                    </FormField>
                                    <FormField label="Categoria Fiscal">
                                        <ERPSelect value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                        </ERPSelect>
                                    </FormField>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dados Financeiros</label>
                                    <FormField label="Data de Aquisição *" required>
                                        <ERPInput type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })} />
                                    </FormField>
                                    <FormField label="Valor de Aquisição (AOA) *" required>
                                        <ERPInput type="number" value={form.purchaseValue} onChange={e => setForm({ ...form, purchaseValue: e.target.value })} placeholder="0.00" />
                                    </FormField>
                                    <FormField label="Valor Residual Est.">
                                        <ERPInput type="number" value={form.residualValue} onChange={e => setForm({ ...form, residualValue: e.target.value })} placeholder="0.00" />
                                    </FormField>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Parâmetros de Amortização</label>
                                    <FormField label="Vida Útil (Meses) *" required>
                                        <ERPInput type="number" value={form.usefulLife} onChange={e => setForm({ ...form, usefulLife: e.target.value })} placeholder="60" />
                                    </FormField>
                                    <FormField label="Método de Cálculo">
                                        <ERPSelect value={form.depreciationMethod} onChange={e => setForm({ ...form, depreciationMethod: e.target.value })}>
                                            {methods.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                        </ERPSelect>
                                    </FormField>
                                    <div className="flex gap-2 justify-end mt-8 border-t border-slate-100 pt-6">
                                        <ActionButton label="Cancelar" variant="secondary" onClick={() => setShowForm(false)} />
                                        <ActionButton
                                            icon={ShieldCheck}
                                            label={saving ? "A PROCESSAR..." : "FINALIZAR REGISTO"}
                                            variant="primary"
                                            onClick={createAsset}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <ERPTable headers={['IDENTIFICAÇÃO / CÓDIGO', 'CATEGORIA', 'DATA AQUIS.', 'V. AQUISIÇÃO', 'VIDA ÚTIL', 'V. LÍQUIDO ATUAL', 'STATUS', '']}>
                        {loading && assets.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="py-20 text-center">
                                    <RefreshCw className="animate-spin text-blue-600 mx-auto mb-2" size={32} />
                                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Consultando registro de ativos...</span>
                                </td>
                            </tr>
                        ) : filtered.map(asset => {
                            const isExpanded = expandedId === asset.id;
                            const depreciationPct = ((asset.purchaseValue - asset.currentValue) / asset.purchaseValue * 100).toFixed(1);

                            return (
                                <React.Fragment key={asset.id}>
                                    <tr className={`hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer ${isExpanded ? 'bg-slate-50' : 'bg-white'}`}
                                        onClick={() => setExpandedId(isExpanded ? null : asset.id)}>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[13px] font-black text-slate-800 uppercase tracking-tight">{asset.name}</span>
                                                <span className="text-[10px] font-bold text-slate-400">{asset.code || 'S/ REDE'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{asset.category}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[11px] font-bold text-slate-600">{new Date(asset.purchaseDate).toLocaleDateString('pt-AO')}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[11px] font-black text-slate-700">{fmt(asset.purchaseValue)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-700">{asset.usefulLife} meses</span>
                                                <div className="w-16 h-1 bg-slate-100 mt-1 overflow-hidden">
                                                    <div className="bg-blue-500 h-full" style={{ width: `${100 - parseFloat(depreciationPct)}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[13px] font-black text-emerald-700">{fmt(asset.currentValue)}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <StatusBadge
                                                status={asset.status === 'ACTIVE' ? 'success' : asset.status === 'FULLY_DEPRECIATED' ? 'warning' : 'danger'}
                                                label={asset.status === 'ACTIVE' ? 'Operacional' : asset.status === 'FULLY_DEPRECIATED' ? 'Amortizado' : 'Alienado'}
                                            />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                                        </td>
                                    </tr>

                                    {isExpanded && (
                                        <tr className="bg-slate-50/50">
                                            <td colSpan={8} className="p-8 border-b border-slate-200 shadow-inner">
                                                <div className="flex items-center justify-between mb-6">
                                                    <SectionHeader
                                                        icon={History}
                                                        title="HISTÓRICO DE AMORTIZAÇÕES"
                                                        subtitle={`Projeção de decaimento patrimonial para ${asset.name}`}
                                                    />
                                                    <ActionButton icon={FileText} label="Gerar Ficha do Ativo" variant="secondary" />
                                                </div>

                                                <div className="grid grid-cols-6 gap-2">
                                                    {asset.depreciationLines.slice(0, 12).map((line, lIdx) => (
                                                        <div key={lIdx} className="bg-white p-3 border border-slate-200 shadow-sm flex flex-col gap-1">
                                                            <span className="text-[9px] font-black text-slate-400 uppercase">{line.period}</span>
                                                            <span className="text-[11px] font-black text-red-700">-{fmt(line.amount).replace('Kz', '')}</span>
                                                            <div className="flex items-center justify-between mt-1">
                                                                <span className="text-[9px] font-bold text-slate-400">Restou</span>
                                                                <span className="text-[9px] font-black text-emerald-600">{fmt(line.bookValueEnd).replace('Kz', '')}</span>
                                                            </div>
                                                            <div className={`mt-2 h-1 w-full ${line.isPosted ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="mt-8 flex gap-8 items-center bg-[#003366]/[0.02] p-6 border-l-4 border-[#003366]">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                                            <Info size={16} />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase">Resumo Técnico</span>
                                                            <span className="text-[11px] font-bold text-slate-700">Ativo sujeito a inspeção física trimestral.</span>
                                                        </div>
                                                    </div>
                                                    <div className="h-10 w-px bg-slate-200" />
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase">MÉTODO FISCAL</span>
                                                        <span className="text-[11px] font-bold text-[#003366]">{asset.depreciationMethod}</span>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </ERPTable>

                    {filtered.length === 0 && !loading && (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-400 bg-white border border-dashed border-slate-200 mt-4 rounded-xl">
                            <Package size={48} className="mb-4 opacity-20" />
                            <p className="text-[14px] font-black uppercase tracking-widest">Nenhum Ativo Localizado</p>
                            <p className="text-[11px] font-bold mt-1">Crie um novo ativo para iniciar o controle de imobilizado.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
