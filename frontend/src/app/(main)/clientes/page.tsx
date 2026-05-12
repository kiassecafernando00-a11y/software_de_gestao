'use client';

import { useState, useEffect } from 'react';
import {
    Users, Building2, User, Mail, Phone, CheckCircle2, Plus, Pencil, X
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    type: string;
    nif: string;
    address: string;
}

export default function ClientesPage() {
    const router = useRouter();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'ALL' | 'COMPANY' | 'INDIVIDUAL'>('ALL');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '', nif: '', address: '', type: 'INDIVIDUAL' });

    async function fetchClients() {
        setLoading(true);
        try {
            const res = await fetch('/api/clients');
            const data = await res.json();
            setClients(Array.isArray(data) ? data : []);
        } catch {
            toast.error('Erro ao aceder ao registo de clientes');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchClients(); }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            if (res.ok) {
                toast.success('Cliente registado com sucesso!');
                setShowForm(false);
                setForm({ name: '', email: '', phone: '', nif: '', address: '', type: 'INDIVIDUAL' });
                fetchClients();
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao registar cliente');
            }
        } finally { setSubmitting(false); }
    }

    const filtered = clients.filter(c => {
        const s = search.toLowerCase();
        const matchSearch = !s || c.name?.toLowerCase().includes(s) || c.nif?.toLowerCase().includes(s) || c.phone?.includes(s) || c.email?.toLowerCase().includes(s);
        const matchType = typeFilter === 'ALL' || c.type === typeFilter;
        return matchSearch && matchType;
    });

    const companies = clients.filter(c => c.type === 'COMPANY').length;
    const individuals = clients.filter(c => c.type !== 'COMPANY').length;

    const columns = [
        {
            key: 'name',
            header: 'Identidade / Nome',
            render: (val: string, row: Client) => (
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 bg-[#003366] text-white flex items-center justify-center font-black text-[10px] shrink-0">
                        {val?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-black text-xs text-slate-800 uppercase tracking-tight leading-none mb-0.5">{val}</span>
                        <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-1">
                            {row.type === 'COMPANY' ? <Building2 size={8} /> : <User size={8} />}
                            {row.type === 'COMPANY' ? 'Entidade Corporativa' : 'Particular'}
                        </span>
                    </div>
                </div>
            )
        },
        {
            key: 'nif',
            header: 'NIF Fiscal',
            width: '130px',
            render: (val: string) => (
                <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-50 border border-[#C8D1D9] px-2 py-0.5">
                    {val || '999999999'}
                </span>
            )
        },
        {
            key: '_contact',
            header: 'Contactos',
            render: (_: any, row: Client) => (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                        <Mail size={9} className="text-slate-300" /> {row.email || 'n/d'}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-black">
                        <Phone size={9} className="text-emerald-600" /> {row.phone || '--- --- ---'}
                    </div>
                </div>
            )
        },
        {
            key: 'address',
            header: 'Endereço',
            render: (val: string) => (
                <span className="text-[9px] text-slate-500 italic">{val || 'Não informado'}</span>
            )
        },
        {
            key: '_status',
            header: 'Estado',
            width: '90px',
            align: 'center' as const,
            render: () => (
                <span className="flex items-center justify-center gap-1 text-emerald-700 font-black text-[8px] uppercase tracking-widest bg-emerald-50 border border-emerald-100 py-0.5 px-2">
                    <CheckCircle2 size={9} /> Activo
                </span>
            )
        },
        {
            key: '_actions',
            header: '',
            width: '60px',
            align: 'center' as const,
            render: (_: any, row: Client) => (
                <button
                    onClick={() => router.push(`/clientes/${row.id}`)}
                    className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-[#003366] transition-colors border border-transparent hover:border-[#C8D1D9]"
                    title="Ver Ficha"
                >
                    <Pencil size={12} />
                </button>
            )
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Users}
                title="Registo de Clientes"
                subtitle="Central de Entidades — Gestão completa da carteira de clientes e parceiros"
                breadcrumb={['Sistema', 'Clientes']}
                onRefresh={fetchClients}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total de Clientes</span>
                    <span className="text-base font-black text-[#003366]">{clients.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Empresas / Corporativos</span>
                    <span className="text-base font-black text-slate-800">{companies}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Particulares</span>
                    <span className="text-base font-black text-slate-800">{individuals}</span>
                </div>
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por nome, NIF, telefone ou email..."
                totalRecords={filtered.length}
                leftContent={
                    <div className="flex items-center gap-1">
                        {(['ALL', 'COMPANY', 'INDIVIDUAL'] as const).map(t => (
                            <button
                                key={t}
                                onClick={() => setTypeFilter(t)}
                                className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest border transition-colors ${typeFilter === t
                                    ? 'bg-[#003366] text-white border-[#003366]'
                                    : 'bg-white text-slate-500 border-[#C8D1D9] hover:bg-slate-50'
                                    }`}
                            >
                                {t === 'ALL' ? 'Todos' : t === 'COMPANY' ? 'Empresas' : 'Particulares'}
                            </button>
                        ))}
                    </div>
                }
            >
                <ActionButton icon={Plus} label="Novo Cliente" variant="primary" onClick={() => setShowForm(true)} />
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable
                    columns={columns}
                    data={filtered}
                    loading={loading}
                    onRowClick={row => router.push(`/clientes/${row.id}`)}
                />
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <Users size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Novo Cliente</span>
                            </div>
                            <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <FormField label="Tipo de Entidade">
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { v: 'INDIVIDUAL', icon: User, label: 'Particular' },
                                        { v: 'COMPANY', icon: Building2, label: 'Empresa' }
                                    ].map(opt => (
                                        <button key={opt.v} type="button"
                                            onClick={() => setForm(f => ({ ...f, type: opt.v }))}
                                            className={`py-2 text-[9px] font-black uppercase tracking-widest border flex items-center justify-center gap-1.5 transition-colors ${form.type === opt.v
                                                ? 'bg-[#003366] text-white border-[#003366]'
                                                : 'border-[#C8D1D9] text-slate-500 hover:bg-slate-50'
                                                }`}>
                                            <opt.icon size={11} /> {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </FormField>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Nome Completo / Razão Social *" className="col-span-2">
                                    <ERPInput required placeholder="Nome do cliente ou empresa" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                </FormField>
                                <FormField label="NIF Fiscal">
                                    <ERPInput placeholder="000000000" className="font-mono" value={form.nif} onChange={e => setForm(f => ({ ...f, nif: e.target.value }))} />
                                </FormField>
                                <FormField label="Telefone">
                                    <ERPInput placeholder="+244 9xx xxx xxx" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                                </FormField>
                                <FormField label="Email" className="col-span-2">
                                    <ERPInput type="email" placeholder="email@empresa.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                                </FormField>
                                <FormField label="Endereço / Morada" className="col-span-2">
                                    <ERPInput placeholder="Rua, nº, bairro..." value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                                </FormField>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">Cancelar</button>
                                <button type="submit" disabled={submitting} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50">
                                    {submitting ? 'A registar...' : 'Registar Cliente'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
