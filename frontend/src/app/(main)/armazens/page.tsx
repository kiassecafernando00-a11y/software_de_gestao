'use client';

import { useState, useEffect } from 'react';
import {
    Warehouse, Plus, ArrowLeftRight, Pencil, Trash2, X, CheckCircle,
    AlertTriangle, Eye, MapPin, ArrowUpRight, ArrowDownLeft, Box, ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput, ERPTextarea } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

const fmt = (n: number) => new Intl.NumberFormat('pt-AO').format(n);

export default function ArmazensPage() {
    const [tab, setTab] = useState<'WAREHOUSES' | 'TRANSFERS'>('WAREHOUSES');
    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [transfers, setTransfers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showDetail, setShowDetail] = useState<any | null>(null);
    const [showTransferForm, setShowTransferForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const emptyWh = { name: '', code: '', location: '', description: '', isDefault: false };
    const [form, setForm] = useState(emptyWh);

    const emptyTransfer = { fromWarehouseId: '', toWarehouseId: '', notes: '', items: [{ productId: '', quantity: '1' }] };
    const [transferForm, setTransferForm] = useState(emptyTransfer);

    useEffect(() => { fetchAll(); }, []);
    useEffect(() => { if (tab === 'TRANSFERS') fetchTransfers(); }, [tab]);

    async function fetchAll() {
        setLoading(true);
        try {
            const [rW, rP] = await Promise.all([fetch('/api/warehouses'), fetch('/api/products')]);
            if (rW.ok) setWarehouses(await rW.json());
            if (rP.ok) setProducts(await rP.json());
        } finally { setLoading(false); }
    }

    async function fetchTransfers() {
        const r = await fetch('/api/warehouses/transfer');
        if (r.ok) setTransfers(await r.json());
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const method = editingId ? 'PUT' : 'POST';
            const url = editingId ? `/api/warehouses/${editingId}` : '/api/warehouses';
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
            if (res.ok) { closeForm(); fetchAll(); toast.success(editingId ? 'Armazém actualizado!' : 'Novo armazém registado!'); }
            else { const d = await res.json(); toast.error(d.error || 'Erro ao salvar armazém'); }
        } finally { setSubmitting(false); }
    }

    async function handleDelete(id: string) {
        if (!window.confirm('Apagar armazém? Esta acção não pode ser desfeita.')) return;
        const res = await fetch(`/api/warehouses/${id}`, { method: 'DELETE' });
        const d = await res.json();
        if (!res.ok) toast.error(d.error || 'Erro ao apagar');
        else { toast.success('Armazém removido'); fetchAll(); }
    }

    async function handleTransfer(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/warehouses/transfer', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...transferForm,
                    items: transferForm.items
                        .filter(i => i.productId && parseInt(i.quantity) > 0)
                        .map(i => ({ productId: i.productId, quantity: parseInt(i.quantity) }))
                })
            });
            const d = await res.json();
            if (!res.ok) toast.error(d.error || 'Erro na transferência');
            else {
                setShowTransferForm(false); setTransferForm(emptyTransfer);
                fetchAll(); fetchTransfers(); toast.success('Transferência de stock concluída!');
            }
        } finally { setSubmitting(false); }
    }

    function openEdit(wh: any) {
        setForm({ name: wh.name, code: wh.code, location: wh.location || '', description: wh.description || '', isDefault: wh.isDefault });
        setEditingId(wh.id); setShowForm(true);
    }
    function closeForm() { setShowForm(false); setEditingId(null); setForm(emptyWh); }
    const addTransferItem = () => setTransferForm(f => ({ ...f, items: [...f.items, { productId: '', quantity: '1' }] }));
    const removeTransferItem = (i: number) => setTransferForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));

    const filteredWh = warehouses.filter(w =>
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.code.toLowerCase().includes(search.toLowerCase()) ||
        (w.location || '').toLowerCase().includes(search.toLowerCase())
    );

    const totalProducts = warehouses.reduce((acc, w) => acc + (w._count?.stocks || 0), 0);
    const lowStockWh = warehouses.filter(w => w.stocks?.some((s: any) => s.quantity <= s.minQuantity && s.minQuantity > 0)).length;

    // Columns
    const whColumns = [
        {
            key: 'code', header: 'Código', width: '90px',
            render: (v: any) => <span className="font-mono text-[10px] font-black text-[#003366]">{v}</span>
        },
        {
            key: 'name', header: 'Armazém',
            render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <div className="flex items-center gap-1">
                        <span className="font-bold text-xs text-slate-800">{row.name}</span>
                        {row.isDefault && <span className="text-[7px] font-black bg-[#003366]/10 text-[#003366] px-1.5 py-0.5 border border-[#003366]/20 uppercase tracking-widest">Padrão</span>}
                    </div>
                    {row.location && <span className="flex items-center gap-0.5 text-[9px] text-slate-400"><MapPin size={8} />{row.location}</span>}
                </div>
            )
        },
        {
            key: '_count', header: 'SKUs', width: '80px', align: 'center' as const,
            render: (_: any, row: any) => <span className="text-xs font-black text-slate-700">{row._count?.stocks || 0}</span>
        },
        {
            key: 'isActive', header: 'Estado', width: '90px', align: 'center' as const,
            render: (v: any) => (
                <span className={`text-[8px] font-black px-2 py-0.5 border uppercase tracking-widest ${v ? 'border-emerald-200 text-emerald-700 bg-emerald-50' : 'border-red-200 text-red-600 bg-red-50'}`}>
                    {v ? 'Em Operação' : 'Inactivo'}
                </span>
            )
        },
        {
            key: '_actions', header: '', width: '90px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1">
                    <button onClick={() => setShowDetail(row)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-[#003366] transition-colors" title="Ver Stock"><Eye size={13} /></button>
                    <button onClick={() => openEdit(row)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors" title="Editar"><Pencil size={13} /></button>
                    {!row.isDefault && <button onClick={() => handleDelete(row.id)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors" title="Apagar"><Trash2 size={13} /></button>}
                </div>
            )
        },
    ];

    const trColumns = [
        {
            key: 'createdAt', header: 'Data/Hora',
            render: (v: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{new Date(v).toLocaleDateString('pt-AO')}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(v).toLocaleTimeString('pt-AO')}</span>
                </div>
            )
        },
        {
            key: 'fromWarehouse', header: 'Origem',
            render: (_: any, row: any) => (
                <div className="flex items-center gap-1.5">
                    <div className="p-1 bg-red-50 text-red-500"><ArrowUpRight size={11} /></div>
                    <div className="flex flex-col">
                        <span className="font-mono text-[9px] font-black text-slate-700">{row.fromWarehouse?.code}</span>
                        <span className="text-[9px] text-slate-400">{row.fromWarehouse?.name}</span>
                    </div>
                </div>
            )
        },
        {
            key: 'toWarehouse', header: 'Destino',
            render: (_: any, row: any) => (
                <div className="flex items-center gap-1.5">
                    <div className="p-1 bg-emerald-50 text-emerald-600"><ArrowDownLeft size={11} /></div>
                    <div className="flex flex-col">
                        <span className="font-mono text-[9px] font-black text-slate-700">{row.toWarehouse?.code}</span>
                        <span className="text-[9px] text-slate-400">{row.toWarehouse?.name}</span>
                    </div>
                </div>
            )
        },
        {
            key: 'items', header: 'Volume', width: '80px', align: 'center' as const,
            render: (v: any) => <span className="text-[9px] font-black text-[#003366] bg-[#003366]/5 border border-[#003366]/10 px-2 py-0.5">{v?.length || 0} sku(s)</span>
        },
        {
            key: 'status', header: 'Estado', width: '100px',
            render: (v: any) => <span className="text-[8px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 uppercase tracking-widest">✓ {v}</span>
        },
        { key: 'notes', header: 'Notas', render: (v: any) => <span className="text-[9px] text-slate-500 italic">{v || 'Operação standard'}</span> },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Warehouse}
                title="Armazéns"
                subtitle="Logística de Warehouse — Gestão multi-localização e transferências inter-armazéns"
                breadcrumb={['Sistema', 'Estoque', 'Armazéns']}
                onRefresh={fetchAll}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Unidades Activas</span>
                    <span className="text-base font-black text-[#003366]">{warehouses.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">SKUs em Stock</span>
                    <span className="text-base font-black text-slate-800">{totalProducts}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Pontos Críticos</span>
                    <span className={`text-base font-black ${lowStockWh > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>{lowStockWh}</span>
                </div>
            </div>

            {/* Tab + Filter */}
            <div className="flex items-center gap-0 border-b border-[#C8D1D9] bg-white shrink-0 px-4">
                {([
                    { id: 'WAREHOUSES', label: 'Rede de Armazéns' },
                    { id: 'TRANSFERS', label: 'Fluxo Logístico' },
                ] as const).map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`px-5 py-2.5 text-[9px] font-black uppercase tracking-widest border-b-2 transition-colors ${tab === t.id
                            ? 'border-[#003366] text-[#003366]'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <FilterBar
                searchValue={tab === 'WAREHOUSES' ? search : ''}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por código, nome ou localização..."
                totalRecords={tab === 'WAREHOUSES' ? filteredWh.length : transfers.length}
            >
                {tab === 'WAREHOUSES' ? (
                    <>
                        <ActionButton icon={ArrowLeftRight} label="Transferência" onClick={() => setShowTransferForm(true)} />
                        <ActionButton icon={Plus} label="Novo Armazém" variant="primary" onClick={() => { setForm(emptyWh); setEditingId(null); setShowForm(true); }} />
                    </>
                ) : null}
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                {tab === 'WAREHOUSES'
                    ? <ERPTable columns={whColumns} data={filteredWh} loading={loading} />
                    : <ERPTable columns={trColumns} data={transfers} loading={false} />
                }
            </div>

            {/* ── Modal: Warehouse Form ── */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-xl shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <Warehouse size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">{editingId ? 'Editar Armazém' : 'Novo Armazém'}</span>
                            </div>
                            <button onClick={closeForm} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Designação Oficial *">
                                    <ERPInput required placeholder="Ex: Armazém Central Norte" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                </FormField>
                                <FormField label="Código *">
                                    <ERPInput required placeholder="Ex: ARM-001" className="font-mono uppercase" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
                                </FormField>
                            </div>
                            <FormField label="Geolocalização / Endereço">
                                <ERPInput placeholder="Morada completa ou coordenadas" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                            </FormField>
                            <FormField label="Notas Operacionais">
                                <ERPInput placeholder="Finalidade ou observações" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                            </FormField>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.isDefault} onChange={e => setForm({ ...form, isDefault: e.target.checked })} className="w-4 h-4 accent-[#003366]" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Definir como armazém padrão</span>
                            </label>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={closeForm} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50">
                                    {submitting ? 'A guardar...' : editingId ? 'Actualizar' : 'Registar Armazém'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Modal: Transfer Form ── */}
            {showTransferForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <ArrowLeftRight size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Requisição Logística — Transferência de Stock</span>
                            </div>
                            <button onClick={() => setShowTransferForm(false)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleTransfer} className="p-5 space-y-4">
                            {/* From / To */}
                            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                                <FormField label="Hub de Origem *">
                                    <select required value={transferForm.fromWarehouseId} onChange={e => setTransferForm({ ...transferForm, fromWarehouseId: e.target.value })}
                                        className="w-full border border-[#C8D1D9] bg-white text-slate-800 px-3 h-8 text-[11px] focus:outline-none focus:border-[#003366] rounded-none appearance-none">
                                        <option value="">Seleccionar armazém...</option>
                                        {warehouses.map(w => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
                                    </select>
                                </FormField>
                                <div className="pb-0.5"><ArrowRight size={14} className="text-[#003366]" /></div>
                                <FormField label="Hub de Destino *">
                                    <select required value={transferForm.toWarehouseId} onChange={e => setTransferForm({ ...transferForm, toWarehouseId: e.target.value })}
                                        className="w-full border border-[#C8D1D9] bg-white text-slate-800 px-3 h-8 text-[11px] focus:outline-none focus:border-[#003366] rounded-none appearance-none">
                                        <option value="">Seleccionar armazém...</option>
                                        {warehouses.filter(w => w.id !== transferForm.fromWarehouseId).map(w => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
                                    </select>
                                </FormField>
                            </div>

                            {/* Items */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Manifesto de Carga *</span>
                                    <button type="button" onClick={addTransferItem} className="text-[8px] font-black text-[#003366] border border-[#003366]/30 px-2 py-0.5 hover:bg-[#003366]/5 uppercase tracking-widest flex items-center gap-1">
                                        <Plus size={10} /> Linha
                                    </button>
                                </div>
                                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                    {transferForm.items.map((item, idx) => (
                                        <div key={idx} className="grid grid-cols-[1fr_80px_auto] gap-2">
                                            <select required value={item.productId} onChange={e => setTransferForm(f => ({ ...f, items: f.items.map((x, i) => i === idx ? { ...x, productId: e.target.value } : x) }))}
                                                className="w-full border border-[#C8D1D9] bg-white text-slate-800 px-3 h-8 text-[11px] focus:outline-none focus:border-[#003366] rounded-none appearance-none">
                                                <option value="">Seleccionar artigo...</option>
                                                {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                                            </select>
                                            <ERPInput type="number" min="1" required value={item.quantity} placeholder="Qtd"
                                                onChange={e => setTransferForm(f => ({ ...f, items: f.items.map((x, i) => i === idx ? { ...x, quantity: e.target.value } : x) }))}
                                                className="text-center" />
                                            {transferForm.items.length > 1 && (
                                                <button type="button" onClick={() => removeTransferItem(idx)} className="p-1.5 bg-red-50 text-red-500 hover:bg-red-100 border border-red-200 transition-colors">
                                                    <Trash2 size={12} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <FormField label="Justificativa Logística">
                                <ERPInput placeholder="Ex: Reforço de stock sazonal / Reposição de quebras" value={transferForm.notes} onChange={e => setTransferForm({ ...transferForm, notes: e.target.value })} />
                            </FormField>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => setShowTransferForm(false)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-emerald-700 text-white hover:bg-emerald-800 transition-colors disabled:opacity-50 flex items-center gap-1.5">
                                    <CheckCircle size={12} /> {submitting ? 'A processar...' : 'Efetivar Transferência'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Modal: Warehouse Stock Detail ── */}
            {showDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <Box size={14} className="text-white" />
                                <div>
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{showDetail.name}</span>
                                    <span className="text-[8px] text-white/50 font-mono ml-2">[{showDetail.code}]</span>
                                </div>
                            </div>
                            <button onClick={() => setShowDetail(null)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#f0f2f5] border-b border-[#C8D1D9]">
                                    <tr>
                                        {['SKU', 'Artigo', 'Qtd Activa', 'Estado'].map(h => (
                                            <th key={h} className="px-4 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e8eaed]">
                                    {(!showDetail.stocks || showDetail.stocks.length === 0) ? (
                                        <tr><td colSpan={4} className="px-4 py-12 text-center text-xs text-slate-400">Inventário Local Vazio</td></tr>
                                    ) : showDetail.stocks.map((st: any) => (
                                        <tr key={st.id} className="hover:bg-[#f0f2f5] transition-colors">
                                            <td className="px-4 py-2"><span className="font-mono text-[9px] font-black text-[#003366]">{st.product?.code || 'S/REF'}</span></td>
                                            <td className="px-4 py-2"><span className="text-xs font-bold text-slate-700">{st.product?.name}</span></td>
                                            <td className="px-4 py-2"><span className="text-xs font-black text-slate-800 font-mono">{fmt(st.quantity)} un</span></td>
                                            <td className="px-4 py-2">
                                                {st.minQuantity > 0 && st.quantity <= st.minQuantity ? (
                                                    <span className="text-[8px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 uppercase tracking-widest flex items-center gap-1 w-fit">
                                                        <AlertTriangle size={8} /> Crítico
                                                    </span>
                                                ) : (
                                                    <span className="text-[8px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 uppercase tracking-widest flex items-center gap-1 w-fit">
                                                        <CheckCircle size={8} /> OK
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end px-5 py-3 border-t border-[#C8D1D9]">
                            <button onClick={() => setShowDetail(null)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Fechar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
