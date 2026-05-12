'use client';

import { useState, useEffect } from 'react';
import {
    Tag, Plus, Search, RefreshCw, Package,
    Calendar, Percent, ToggleLeft, ToggleRight, Trash2, Clock, CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, ERPTable, StatusBadge, KPIItem, ERPInput } from '@/components/ui/ERPPageWrapper';

interface Product { id: string; name: string; code: string | null; }
interface Promotion {
    id: string;
    name: string;
    description: string | null;
    discountPct: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    product: Product | null;
}

export default function PromocoesPage() {
    const [promos, setPromos] = useState<Promotion[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '', description: '', discountPct: '', productId: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        isActive: true
    });

    useEffect(() => { fetchData(); fetchProducts(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/marketing/promotions');
            const data = await res.json();
            setPromos(Array.isArray(data) ? data : []);
        } catch { toast.error('Erro ao carregar promoções'); }
        finally { setLoading(false); }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await res.json();
            setProducts(Array.isArray(data?.products || data) ? (data?.products || data) : []);
        } catch { }
    };

    const createPromo = async () => {
        if (!form.name || !form.discountPct || !form.startDate || !form.endDate) {
            return toast.error('Nome, desconto e datas são obrigatórios.');
        }
        setSaving(true);
        try {
            const res = await fetch('/api/marketing/promotions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, discountPct: parseFloat(form.discountPct) })
            });
            if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
            toast.success('Promoção criada!');
            setShowForm(false);
            setForm({ name: '', description: '', discountPct: '', productId: '', startDate: new Date().toISOString().split('T')[0], endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], isActive: true });
            fetchData();
        } catch (e: any) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const now = new Date();
    const isPromoActive = (p: Promotion) => p.isActive && new Date(p.startDate) <= now && new Date(p.endDate) >= now;
    const isExpired = (p: Promotion) => new Date(p.endDate) < now;

    const filtered = promos.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.product?.name || '').toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || (filterStatus === 'active' ? isPromoActive(p) : !isPromoActive(p));
        return matchSearch && matchStatus;
    });

    const activeCount = promos.filter(isPromoActive).length;
    const totalDiscount = promos.filter(isPromoActive).reduce((s, p) => s + p.discountPct, 0);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Tag}
                title="Gestão de Promoções"
                subtitle="Campanhas promocionais e descontos automáticos"
                breadcrumb={['Comercial', 'Marketing', 'Promoções']}
                statusText="Active"
                statusOk={true}
                onRefresh={fetchData}
                loading={loading}
            />

            <FilterBar totalRecords={filtered.length} onSearchChange={setSearch} placeholder="Pesquisar promoções ou produtos...">
                <div className="flex items-center bg-white border border-[#C8D1D9] h-[30px] rounded-none shadow-sm overflow-hidden mr-4">
                    {([['all', 'Todas'], ['active', 'Ativas'], ['inactive', 'Inativas']] as const).map(([val, label]) => (
                        <button
                            key={val}
                            onClick={() => setFilterStatus(val as any)}
                            className={`px-3 py-1 font-black text-[9px] uppercase tracking-widest transition-colors h-full border-r border-[#C8D1D9] last:border-r-0 ${filterStatus === val ? 'bg-[#003366] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <ActionButton icon={Plus} label="Nova Promoção" variant="primary" onClick={() => setShowForm(!showForm)} className={showForm ? 'bg-slate-600' : ''} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1200px] mx-auto space-y-3">

                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-3 divide-x divide-[#C8D1D9] shadow-sm">
                        <KPIItem label="Promoções Ativas" value={activeCount} highlight />
                        <KPIItem label="Total Campanha" value={promos.length} />
                        <KPIItem label="Desconto Médio" value={activeCount > 0 ? `${(totalDiscount / activeCount).toFixed(1)}%` : '—'} trend="neutral" trendValue="Referência" />
                    </div>

                    {showForm && (
                        <div className="bg-white border top-0 border-[#003366]  shadow-lg shadow-[#003366]/5 overflow-hidden animate-slide-down">
                            <div className="bg-[#003366] text-white px-4 py-2 flex justify-between items-center">
                                <h3 className="text-[10px] uppercase font-black tracking-widest flex items-center gap-2">
                                    <Plus size={14} /> Delinear Campanha
                                </h3>
                                <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white transition-colors">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <ERPInput label="Nomenclatura da Campanha" value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Ex: Black Friday" required />
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1.5">Produto Alvo (Opcional)</label>
                                        <select
                                            value={form.productId}
                                            onChange={e => setForm({ ...form, productId: e.target.value })}
                                            className="w-full h-8 px-3 border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none focus:border-[#003366] transition-colors rounded-none"
                                        >
                                            <option value="">— Aplicação Global —</option>
                                            {products.map(p => <option key={p.id} value={p.id}>{p.name} {p.code ? `(${p.code})` : ''}</option>)}
                                        </select>
                                    </div>
                                    <ERPInput label="Descrição / Notas Internas" value={form.description} onChange={v => setForm({ ...form, description: v })} placeholder="Descreva os detalhes..." />
                                </div>
                                <div className="space-y-3">
                                    <ERPInput label="Taxa de Desconto (%)" value={form.discountPct} onChange={v => setForm({ ...form, discountPct: v })} min={0} max={100} type="number" required />
                                    <div className="grid grid-cols-2 gap-3">
                                        <ERPInput label="Data Inicial" value={form.startDate} onChange={v => setForm({ ...form, startDate: v })} type="date" required />
                                        <ERPInput label="Vigência Final" value={form.endDate} onChange={v => setForm({ ...form, endDate: v })} type="date" required />
                                    </div>
                                    <div className="pt-4 flex justify-end gap-2">
                                        <button onClick={() => setShowForm(false)} className="px-4 py-1.5 border border-slate-300 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors">Cancelar</button>
                                        <button onClick={createPromo} disabled={saving} className="px-4 py-1.5 bg-[#003366] text-white border border-[#002244] text-[10px] font-black uppercase tracking-widest hover:bg-[#002244] transition-colors disabled:opacity-50">
                                            {saving ? 'A Processar...' : 'Ativar Campanha'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}


                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-12 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="w-8 h-8 border-2 border-[#003366]/20 border-t-[#003366] rounded-full animate-spin mb-3"></div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sincronizando Banco de Dados...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-16 bg-white border border-[#C8D1D9] shadow-sm">
                            <Tag size={48} className="text-slate-200 mb-4" />
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Nenhuma Campanha Promocional Encontrada</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {filtered.map(p => {
                                const active = isPromoActive(p);
                                const expired = isExpired(p);
                                const daysLeft = Math.ceil((new Date(p.endDate).getTime() - now.getTime()) / 86400000);

                                return (
                                    <div key={p.id} className="bg-white border border-[#C8D1D9] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col group">
                                        {/* Top Color Bar Baseado em Status */}
                                        <div className={`h-1 w-full ${active ? 'bg-emerald-500' : expired ? 'bg-red-500' : 'bg-slate-300'}`} />

                                        {/* Watermark Percentage */}
                                        <div className="absolute -right-4 -bottom-6 text-6xl font-black text-slate-100 group-hover:scale-110 transition-transform select-none z-0">
                                            {p.discountPct}%
                                        </div>

                                        <div className="p-4 flex-1 z-10 flex flex-col">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="max-w-[70%]">
                                                    <h4 className="text-xs font-black text-[#003366] uppercase tracking-tight leading-tight line-clamp-2">{p.name}</h4>
                                                    <p className="text-[9px] font-bold text-slate-500 mt-1 uppercase truncate">{p.product ? p.product.name : 'Válido em Toda Linha'}</p>
                                                </div>
                                                <StatusBadge
                                                    status={active ? 'success' : expired ? 'error' : 'warning'}
                                                    label={active ? 'EM VIGOR' : expired ? 'VENCIDA' : 'INATIVA'}
                                                />
                                            </div>

                                            <div className="flex items-baseline gap-1 my-3">
                                                <span className="text-3xl font-black tracking-tighter text-slate-800">{p.discountPct}</span>
                                                <span className="text-lg font-black text-slate-400">%</span>
                                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 ml-1">OFF</span>
                                            </div>

                                            {p.description && (
                                                <p className="text-[10px] text-slate-600 mb-4 line-clamp-2 italic leading-relaxed">
                                                    "{p.description}"
                                                </p>
                                            )}

                                            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                        <Calendar size={10} className="text-slate-400" /> INÍCIO
                                                    </span>
                                                    <span className="text-[9px] font-bold text-slate-700">{new Date(p.startDate).toLocaleDateString()}</span>
                                                </div>
                                                <div className="w-px h-6 bg-slate-200"></div>
                                                <div className="flex flex-col gap-0.5 items-end">
                                                    <span className={`text-[8px] font-black uppercase tracking-widest flex items-center gap-1 ${expired ? 'text-red-500' : 'text-slate-400'}`}>
                                                        <Calendar size={10} /> FINAL {(!expired && daysLeft > 0) && <span className="text-amber-500">(-{daysLeft}d)</span>}
                                                    </span>
                                                    <span className={`text-[9px] font-bold ${expired ? 'text-red-600 line-through decoration-red-400/50' : 'text-slate-700'}`}>{new Date(p.endDate).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}
