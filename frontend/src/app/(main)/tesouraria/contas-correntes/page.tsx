'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users, Search, Download, Building2, User, ChevronRight, History
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable,
    StatusBadge, KPIItem
} from '@/components/ui/ERPPageWrapper';

interface AccountEntity {
    id: string;
    name: string;
    type: 'CLIENT' | 'SUPPLIER';
    nif: string | null;
    phone: string | null;
    pendingAmount: number;
    creditLimit?: number;
    creditBalance?: number;
}

export default function CurrentAccountsPage() {
    const router = useRouter();
    const [entities, setEntities] = useState<AccountEntity[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'CLIENT' | 'SUPPLIER'>('CLIENT');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => { fetchAccounts(); }, []);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/current-accounts');
            if (res.ok) {
                const data = await res.json();
                setEntities([...data.clients, ...data.suppliers]);
            }
        } catch (error) {
            console.error('Error fetching current accounts:', error);
            toast.error('Erro ao sincronizar contas correntes.');
        } finally {
            setLoading(false);
        }
    };

    const filteredEntities = entities.filter(e =>
        e.type === activeTab &&
        (e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (e.nif && e.nif.includes(searchTerm)))
    );

    const totalPending = filteredEntities.reduce((acc, curr) => acc + curr.pendingAmount, 0);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Users}
                title="Contas Correntes"
                subtitle="Monitorização analítica de saldos pendentes e crédito"
                breadcrumb={['Finanças', 'Tesouraria', 'Contas Correntes']}
                statusText="Liquidity Monitor"
                statusOk={true}
                onRefresh={fetchAccounts}
                loading={loading}
            >
                <ActionButton icon={Download} label="Exportar Balancete" onClick={() => toast.info('A preparar exportação...')} variant="outline" />
            </ContextHeader>

            <FilterBar totalRecords={filteredEntities.length} onSearchChange={setSearchTerm}>
                <div className="flex items-center bg-white border border-[#C8D1D9] h-[30px] rounded-none shadow-sm overflow-hidden mr-4">
                    <button
                        onClick={() => setActiveTab('CLIENT')}
                        className={`px-3 py-1 font-black text-[9px] uppercase tracking-widest transition-colors h-full border-r border-[#C8D1D9] ${activeTab === 'CLIENT' ? 'bg-[#003366] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Clientes
                    </button>
                    <button
                        onClick={() => setActiveTab('SUPPLIER')}
                        className={`px-3 py-1 font-black text-[9px] uppercase tracking-widest transition-colors h-full ${activeTab === 'SUPPLIER' ? 'bg-[#003366] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Fornecedores
                    </button>
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1400px] mx-auto space-y-3">

                    {/* KPI Dashboard */}
                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-1 md:grid-cols-3 divide-x divide-[#C8D1D9] shadow-sm mb-4">
                        <KPIItem
                            label={activeTab === 'CLIENT' ? 'Volume por Receber' : 'Passivo Circulante'}
                            value={formatCurrency(totalPending)}
                            trend={activeTab === 'CLIENT' ? 'up' : 'down'}
                            trendValue="Pendente"
                            highlight
                        />
                        <KPIItem
                            label="Entidades Ativas"
                            value={filteredEntities.length}
                        />
                        <div className="flex items-center justify-center p-4 cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => toast.info('A abrir histórico global...')}>
                            <div className="flex items-center gap-3 text-[#003366]">
                                <History size={20} />
                                <span className="font-bold text-[11px] uppercase tracking-widest">Ver Historial Completo</span>
                            </div>
                        </div>
                    </div>

                    {/* Table Area */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                        <ERPTable
                            headers={['Entidade & Identificação', 'Contacto', 'Saldo em Aberto', 'Gestão']}
                            loading={loading}
                        >
                            {filteredEntities.map((ent, i) => (
                                <tr key={ent.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                    <td className="px-3 py-3 border-r border-slate-100 items-center justify-center">
                                        <div className="flex flex-col items-start gap-1">
                                            <div className="flex items-center gap-2 text-[#003366] font-bold text-xs uppercase uppercase">
                                                {ent.type === 'CLIENT' ? <User size={14} /> : <Building2 size={14} />}
                                                {ent.name}
                                            </div>
                                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                                NIF: {ent.nif || 'ISENTO'}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-slate-700 font-medium text-[11px]">
                                        {ent.phone || '—'}
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        <div className={`text-sm font-black tracking-tight font-mono ${ent.pendingAmount > 0 ? 'text-orange-600' : 'text-emerald-600'}`}>
                                            {formatCurrency(ent.pendingAmount)}
                                        </div>
                                        <div className="text-[9px] font-black uppercase tracking-widest mt-1 text-slate-400">
                                            {ent.pendingAmount > 0 ? 'Débito Pendente' : 'Regularizado'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-center">
                                        <button className="p-1.5 bg-slate-100 hover:bg-[#003366] text-slate-500 hover:text-white transition-colors" title="Ver Detalhes">
                                            <ChevronRight size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {!loading && filteredEntities.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center">
                                        <Users size={32} className="mx-auto text-slate-200 mb-3" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nenhum registo localizado</p>
                                    </td>
                                </tr>
                            )}
                        </ERPTable>
                    </div>
                </div>
            </div>
        </div>
    );
}
