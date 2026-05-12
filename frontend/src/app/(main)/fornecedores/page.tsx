'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Building2, Mail, Phone, Globe, MapPin,
    FileText, X, CheckCircle2, User, Building,
    Filter, ArrowLeft, Loader2, Database, Truck
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton, FormField, ERPInput, ERPTable, KPIItem } from '@/components/ui/ERPPageWrapper';

interface Supplier {
    id: string;
    name: string;
    email: string;
    phone: string;
    nif: string;
    website: string;
    address?: string;
    notes?: string;
}

export default function FornecedoresPage() {
    const router = useRouter();
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', nif: '', address: '', website: '', notes: ''
    });

    useEffect(() => {
        fetchSuppliers();
    }, []);

    async function fetchSuppliers() {
        setLoading(true);
        try {
            const res = await fetch('/api/suppliers');
            const data = await res.json();
            if (Array.isArray(data)) {
                setSuppliers(data);
            } else { setSuppliers([]); }
        } catch (error) { toast.error('Erro ao carregar fornecedores'); }
        finally { setLoading(false); }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/suppliers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setShowForm(false);
                fetchSuppliers();
                setFormData({ name: '', email: '', phone: '', nif: '', address: '', website: '', notes: '' });
                toast.success('Fornecedor registado com sucesso!');
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao registar fornecedor');
            }
        } catch { toast.error('Ocorreu um erro inesperado'); }
        finally { setIsSubmitting(false); }
    }

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.nif && s.nif.includes(searchTerm)) ||
        (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const columns = [
        {
            key: 'name',
            header: 'Entidade de Suprimento',
            render: (val: string, row: Supplier) => (
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0 shadow-sm">
                        <Building size={14} />
                    </div>
                    <div className="flex flex-col">
                        <Link href={`/fornecedores/${row.id}`} className="font-black text-[11px] text-[#003366] hover:underline uppercase tracking-tight leading-none mb-0.5">
                            {val}
                        </Link>
                        <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest">
                            ID: #{row.id.slice(-6)}
                        </span>
                    </div>
                </div>
            )
        },
        {
            key: '_contact',
            header: 'Contactos Oficiais',
            render: (_: any, row: Supplier) => (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-medium">
                        <Mail size={9} className="text-slate-400" /> {row.email || 'S/ Correio Eletrônico'}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-700 font-black">
                        <Phone size={9} className="text-[#003366]" /> {row.phone || 'S/ Contacto Telefónico'}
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
                    {val || 'ISENTO/NÃO INF.'}
                </span>
            )
        },
        {
            key: 'website',
            header: 'Presença Digital',
            render: (val: string) => val ? (
                <a href={val.startsWith('http') ? val : `https://${val}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[9px] font-black text-[#005FB8] hover:underline uppercase tracking-widest">
                    <Globe size={10} /> Visitar Web
                </a>
            ) : <span className="text-[9px] text-slate-400 italic">OFFLINE</span>
        },
        {
            key: '_status',
            header: 'Estado Operacional',
            width: '120px',
            align: 'center' as const,
            render: () => (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest border bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm">
                    <CheckCircle2 size={9} /> ACTIVO
                </span>
            )
        }
    ];

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9]">
            <ContextHeader
                icon={Truck}
                title="Gestão de Fornecedores"
                subtitle="Diretório de Supply Chain | Entidades de Suprimento"
                breadcrumb={['Sistema', 'Compras', 'Fornecedores']}
                onRefresh={fetchSuppliers}
                loading={loading}
            />

            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0 shadow-sm">
                <KPIItem label="Total Entidades" value={suppliers.length} icon={Building2} />
                <KPIItem label="Diretório Integrado" value="100%" trend="up" trendValue="CERT" />
                <KPIItem label="Sincronização" value="Ativa" highlight icon={Database} />
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Pesquisar por nome, NIF ou contactos..."
                totalRecords={filteredSuppliers.length}
            >
                <ActionButton icon={Plus} label="Novo Fornecedor" variant="primary" onClick={() => setShowForm(true)} />
            </FilterBar>

            <div className="flex-1 overflow-hidden p-3 custom-scrollbar">
                <div className="max-w-[1600px] mx-auto bg-white border border-[#C8D1D9] shadow-sm">
                    <ERPTable
                        columns={columns}
                        data={filteredSuppliers}
                        loading={loading}
                        onRowClick={row => router.push(`/fornecedores/${row.id}`)}
                    />
                </div>
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366] shrink-0">
                            <div className="flex items-center gap-2">
                                <Truck size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Novo Parceiro de Suprimentos</span>
                            </div>
                            <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white transition-colors"><X size={17} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                            <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar">
                                <div className="p-4 bg-indigo-50 border border-indigo-100 mb-2">
                                    <h4 className="text-[10px] uppercase font-black tracking-widest text-[#003366] mb-1">Dados Corporativos da Entidade</h4>
                                    <p className="text-[11px] text-slate-500 font-medium">Preencha com cautela para garantir integridade na faturação futura.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <FormField label="Razão Social / Nome *" className="col-span-full" fullWidth>
                                        <ERPInput required placeholder="Ex: Distribuidora Global S.A." value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                    </FormField>
                                    <FormField label="Identificação Fiscal (NIF)">
                                        <ERPInput placeholder="000000000" className="font-mono text-[11px]" value={formData.nif} onChange={e => setFormData({ ...formData, nif: e.target.value.toUpperCase() })} />
                                    </FormField>
                                    <FormField label="E-mail Operacional">
                                        <ERPInput type="email" placeholder="geral@fornecedor.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                    </FormField>
                                    <FormField label="Contacto Telefónico">
                                        <ERPInput placeholder="+244 9XX XXX XXX" className="font-mono text-[11px]" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                    </FormField>
                                    <FormField label="Website Web Institucional">
                                        <ERPInput placeholder="https://www.site.com" value={formData.website} onChange={e => setFormData({ ...formData, website: e.target.value })} />
                                    </FormField>
                                    <FormField label="Sede / Morada Fisíca" className="col-span-full" fullWidth>
                                        <ERPInput placeholder="Informações de localização da sede ou armazém..." value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                    </FormField>
                                    <div className="col-span-full">
                                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Anotações / Condições Técnicas</label>
                                        <textarea
                                            value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                            placeholder="Detalhes sobre prazos de concessão, descontos, termos de contrato..."
                                            rows={3}
                                            className="w-full p-3 border border-[#C8D1D9] bg-white text-[12px] text-slate-700 outline-none focus:border-[#003366] transition-colors resize-vertical font-medium"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 p-4 border-t border-[#C8D1D9] bg-slate-50 shrink-0">
                                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 text-[10px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-100 transition-colors">Cancelar</button>
                                <button type="submit" disabled={isSubmitting} className="px-6 py-2 text-[10px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50 flex items-center gap-2">
                                    {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Adicionar Entidade
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

