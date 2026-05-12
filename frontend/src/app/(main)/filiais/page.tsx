'use client';

import { useState, useEffect } from 'react';
import {
    Building2, Plus, MapPin, Users, BarChart3, Pencil, Trash2, X, TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput, ERPSelect } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

const fmt = (n: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(n);
const EMPTY_FORM = { name: '', code: '', address: '', phone: '', email: '', nif: '', managerId: '', isActive: true };

export default function FiliaisPage() {
    const [branches, setBranches] = useState<any[]>([]);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showStats, setShowStats] = useState<any | null>(null);
    const [branchStats, setBranchStats] = useState<any | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);

    useEffect(() => { fetchAll(); }, []);
    useEffect(() => {
        const sl = search.toLowerCase();
        setFiltered(branches.filter(b =>
            b.name.toLowerCase().includes(sl) || b.code.toLowerCase().includes(sl)
        ));
    }, [search, branches]);

    async function fetchAll() {
        setLoading(true);
        try {
            const [rB, rU] = await Promise.all([fetch('/api/branches'), fetch('/api/admin/users')]);
            if (rB.ok) setBranches(await rB.json());
            if (rU.ok) { const d = await rU.json(); setUsers(d.users || []); }
        } finally { setLoading(false); }
    }

    async function fetchBranchStats(id: string) {
        setLoadingStats(true);
        try {
            const r = await fetch(`/api/branches/${id}/stats`);
            if (r.ok) setBranchStats(await r.json());
        } finally { setLoadingStats(false); }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const method = editingId ? 'PUT' : 'POST';
            const url = editingId ? `/api/branches/${editingId}` : '/api/branches';
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
            if (res.ok) { closeForm(); fetchAll(); toast.success(editingId ? 'Filial atualizada!' : 'Filial criada com sucesso!'); }
            else { const d = await res.json(); toast.error(d.error || 'Erro ao salvar filial'); }
        } finally { setSubmitting(false); }
    }

    async function handleDelete(id: string) {
        if (!window.confirm('Deseja eliminar esta filial?')) return;
        const res = await fetch(`/api/branches/${id}`, { method: 'DELETE' });
        const d = await res.json();
        if (!res.ok) toast.error(d.error || 'Erro ao eliminar');
        else { fetchAll(); toast.success('Filial eliminada com sucesso!'); }
    }

    function openEdit(b: any) {
        setForm({ name: b.name, code: b.code, address: b.address || '', phone: b.phone || '', email: b.email || '', nif: b.nif || '', managerId: b.managerId || '', isActive: b.isActive });
        setEditingId(b.id);
        setShowForm(true);
    }

    function closeForm() { setShowForm(false); setEditingId(null); setForm(EMPTY_FORM); }

    const columns = [
        {
            key: 'name', header: 'Filial', render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <span className="font-bold text-xs text-slate-800">{row.name}</span>
                    <span className="font-mono text-[9px] text-[#003366]">{row.code}</span>
                </div>
            )
        },
        {
            key: 'address', header: 'Localização', render: (v: any) => (
                <div className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin size={10} /> {v || 'Não definido'}
                </div>
            )
        },
        { key: 'manager', header: 'Gestor', render: (_: any, row: any) => <span className="text-xs text-slate-700">{row.manager?.name || '—'}</span> },
        {
            key: '_users', header: 'Utilizadores', width: '90px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1 text-xs text-emerald-700">
                    <Users size={11} /> {row._count?.users || 0}
                </div>
            )
        },
        {
            key: 'isActive', header: 'Estado', width: '80px', align: 'center' as const,
            render: (v: any) => (
                <span className={`text-[8px] font-black px-2 py-0.5 border uppercase tracking-widest ${v ? 'border-emerald-200 text-emerald-700 bg-emerald-50' : 'border-red-200 text-red-600 bg-red-50'}`}>
                    {v ? 'Activa' : 'Inactiva'}
                </span>
            )
        },
        {
            key: '_actions', header: '', width: '80px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1">
                    <button onClick={() => { setShowStats(row); fetchBranchStats(row.id); }} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-[#003366] transition-colors" title="Estatísticas">
                        <BarChart3 size={13} />
                    </button>
                    <button onClick={() => openEdit(row)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors" title="Editar">
                        <Pencil size={13} />
                    </button>
                    <button onClick={() => handleDelete(row.id)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors" title="Eliminar">
                        <Trash2 size={13} />
                    </button>
                </div>
            )
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Building2}
                title="Filiais"
                subtitle="Gestão de Localizações — Controle múltiplas unidades e seu desempenho"
                breadcrumb={['Sistema', 'Configurações', 'Filiais']}
                onRefresh={fetchAll}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total de Filiais</span>
                    <span className="text-base font-black text-[#003366]">{branches.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Activas</span>
                    <span className="text-base font-black text-emerald-700">{branches.filter(b => b.isActive).length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Com Gestor</span>
                    <span className="text-base font-black text-slate-800">{branches.filter(b => b.managerId).length}</span>
                </div>
            </div>

            <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Pesquisar por nome ou código da filial..." totalRecords={filtered.length}>
                <ActionButton icon={Plus} label="Nova Filial" variant="primary" onClick={() => setShowForm(true)} />
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable columns={columns} data={filtered} loading={loading} />
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">{editingId ? 'Editar Filial' : 'Nova Filial'}</span>
                            <button onClick={closeForm} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Nome da Filial *">
                                    <ERPInput required placeholder="Ex: Filial Lubango" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                </FormField>
                                <FormField label="Código *">
                                    <ERPInput required placeholder="Ex: FIL-01" className="uppercase font-mono" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
                                </FormField>
                                <FormField label="Gestor">
                                    <ERPSelect value={form.managerId} onChange={e => setForm({ ...form, managerId: e.target.value })}>
                                        <option value="">Seleccionar gestor...</option>
                                        {users.map((u: any) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                                    </ERPSelect>
                                </FormField>
                                <FormField label="Endereço">
                                    <ERPInput value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                                </FormField>
                                <FormField label="Telefone">
                                    <ERPInput value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                                </FormField>
                                <FormField label="Email">
                                    <ERPInput type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                                </FormField>
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-[#003366]" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Filial Activa</span>
                            </label>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={closeForm} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50">
                                    {submitting ? 'A guardar...' : editingId ? 'Actualizar' : 'Criar Filial'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stats Modal */}
            {showStats && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-xl shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Desempenho: {showStats.name}</span>
                            <button onClick={() => { setShowStats(null); setBranchStats(null); }} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <div className="p-5">
                            {loadingStats ? (
                                <p className="text-center text-slate-400 text-xs py-8">A calcular métricas...</p>
                            ) : branchStats ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { label: 'Facturação Total', value: fmt(branchStats.summary.revenue), color: 'emerald' },
                                            { label: 'Lucro Estimado', value: fmt(branchStats.summary.profit), color: 'blue' },
                                            { label: 'Documentos Pagos', value: branchStats.summary.invoices, color: 'slate' },
                                            { label: 'Utilizadores', value: branchStats.summary.users, color: 'slate' },
                                        ].map((stat, i) => (
                                            <div key={i} className="p-3 border border-[#C8D1D9] bg-[#f0f2f5]">
                                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                                <p className={`text-sm font-black ${stat.color === 'emerald' ? 'text-emerald-700' : stat.color === 'blue' ? 'text-[#003366]' : 'text-slate-800'}`}>{stat.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Histórico (6 Meses)</p>
                                        <div className="flex items-end gap-1 h-24 bg-[#f0f2f5] border border-[#C8D1D9] p-2">
                                            {branchStats.monthlyRevenue.map((m: any, i: number) => {
                                                const max = Math.max(...branchStats.monthlyRevenue.map((x: any) => x.value)) || 1;
                                                return (
                                                    <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                                                        <div style={{ height: `${(m.value / max) * 100}%`, minHeight: '2px' }} className="w-full bg-[#003366]" />
                                                        <span className="text-[7px] text-slate-400 font-black">{m.label}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-center text-slate-400 text-xs py-8">Sem dados disponíveis.</p>
                            )}
                            <div className="flex justify-end mt-4 pt-3 border-t border-[#C8D1D9]">
                                <button onClick={() => { setShowStats(null); setBranchStats(null); }} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Fechar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
