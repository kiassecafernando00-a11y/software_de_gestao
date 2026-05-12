'use client';

import { useState, useEffect } from 'react';
import { Plus, Truck, Globe, X, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput, ERPTextarea } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

interface Supplier {
    id: string; name: string; email: string; phone: string; nif: string; website: string; address: string; notes: string;
}

const EMPTY_FORM = { name: '', email: '', phone: '', nif: '', address: '', website: '', notes: '' };

export default function FornecedoresPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [filtered, setFiltered] = useState<Supplier[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState(EMPTY_FORM);

    useEffect(() => { fetchSuppliers(); }, []);
    useEffect(() => {
        const sl = searchTerm.toLowerCase();
        setFiltered(suppliers.filter(s =>
            s.name.toLowerCase().includes(sl) ||
            (s.email || '').toLowerCase().includes(sl) ||
            (s.nif || '').toLowerCase().includes(sl) ||
            (s.phone || '').toLowerCase().includes(sl)
        ));
    }, [searchTerm, suppliers]);

    async function fetchSuppliers() {
        setLoading(true);
        try {
            const res = await fetch('/api/suppliers');
            const data = await res.json();
            if (Array.isArray(data)) {
                setSuppliers(data.filter((s: any) =>
                    !['Despesa Interna', 'Despesa Geral', 'Fornecedor Diverso'].includes(s.name)
                ));
            }
        } catch { toast.error('Erro ao carregar fornecedores.'); }
        finally { setLoading(false); }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/suppliers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setShowForm(false);
                setFormData(EMPTY_FORM);
                fetchSuppliers();
                toast.success('Fornecedor adicionado com sucesso!');
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao registar fornecedor.');
            }
        } catch { toast.error('Erro de conexão.'); }
        finally { setSubmitting(false); }
    }

    const columns = [
        {
            key: 'name', header: 'Fornecedor', render: (_: any, row: any) => (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-[#003366]/10 border border-[#003366]/20 flex items-center justify-center shrink-0">
                        <Truck size={11} className="text-[#003366]" />
                    </div>
                    <Link href={`/compras/fornecedores/${row.id}`} className="font-bold text-[#003366] hover:underline text-xs">
                        {row.name}
                    </Link>
                </div>
            )
        },
        { key: 'nif', header: 'NIF', width: '120px', render: (v: any) => <span className="font-mono text-xs text-slate-600">{v || '—'}</span> },
        {
            key: 'email', header: 'Contactos', render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <span className="text-xs text-slate-700">{row.email || '—'}</span>
                    <span className="text-[9px] text-slate-400">{row.phone || ''}</span>
                </div>
            )
        },
        {
            key: 'website', header: 'Website', width: '100px', render: (v: any) => v ? (
                <a href={v.startsWith('http') ? v : `https://${v}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[9px] font-black text-[#003366] uppercase tracking-widest hover:underline">
                    <Globe size={10} /> Visitar
                </a>
            ) : <span className="text-slate-300">—</span>
        },
        {
            key: '_actions', header: '', width: '40px', align: 'center' as const,
            render: (_: any, row: any) => (
                <Link href={`/compras/fornecedores/${row.id}`}>
                    <ChevronRight size={14} className="text-slate-400 hover:text-[#003366] transition-colors" />
                </Link>
            )
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Truck}
                title="Fornecedores"
                subtitle="Cadeia de Abastecimento — Gerencie fornecedores e parceiros comerciais"
                breadcrumb={['Sistema', 'Compras', 'Fornecedores']}
                onRefresh={fetchSuppliers}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total de Fornecedores</span>
                    <span className="text-base font-black text-[#003366]">{suppliers.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Com NIF Registado</span>
                    <span className="text-base font-black text-slate-800">{suppliers.filter(s => s.nif).length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Com Website</span>
                    <span className="text-base font-black text-slate-800">{suppliers.filter(s => s.website).length}</span>
                </div>
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Pesquisar por nome, NIF, email, telefone..."
                totalRecords={filtered.length}
            >
                <ActionButton icon={Plus} label="Novo Fornecedor" variant="primary" onClick={() => setShowForm(true)} />
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable columns={columns} data={filtered} loading={loading} />
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                <Truck size={15} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Novo Fornecedor</span>
                            </div>
                            <button onClick={() => { setShowForm(false); setFormData(EMPTY_FORM); }} className="text-white/70 hover:text-white transition-colors">
                                <X size={17} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Nome da Empresa *">
                                    <ERPInput required placeholder="Ex: Distribuidora XYZ Lda" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </FormField>
                                <FormField label="NIF">
                                    <ERPInput placeholder="Número Fiscal" className="font-mono" value={formData.nif} onChange={e => setFormData({ ...formData, nif: e.target.value })} />
                                </FormField>
                                <FormField label="Email">
                                    <ERPInput type="email" placeholder="contato@fornecedor.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </FormField>
                                <FormField label="Telefone">
                                    <ERPInput placeholder="+244 9XX XXX XXX" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </FormField>
                                <FormField label="Website">
                                    <ERPInput placeholder="https://..." value={formData.website} onChange={e => setFormData({ ...formData, website: e.target.value })} />
                                </FormField>
                                <FormField label="Endereço">
                                    <ERPInput placeholder="Localização completa" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                </FormField>
                            </div>
                            <FormField label="Notas">
                                <ERPTextarea placeholder="Observações sobre este fornecedor..." rows={3} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                            </FormField>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#C8D1D9]">
                                <button type="button" onClick={() => { setShowForm(false); setFormData(EMPTY_FORM); }}
                                    className="px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={submitting}
                                    className="px-6 py-2 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50">
                                    {submitting ? 'A guardar...' : 'Registar Fornecedor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
