'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus, Search, Edit2, Trash2, Landmark, Wallet, RefreshCw,
    ShieldCheck, Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable,
    StatusBadge, KPIItem
} from '@/components/ui/ERPPageWrapper';

export default function AccountsPage() {
    const router = useRouter();
    const [accounts, setAccounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => { fetchAccounts(); }, []);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/accounts');
            if (res.ok) setAccounts(await res.json());
        } catch (error) {
            toast.error('Erro ao carregar contas.');
        } finally {
            setLoading(false);
        }
    };

    const deleteAccount = async (id: string) => {
        if (!window.confirm('Eliminar esta conta?')) return;
        try {
            const res = await fetch(`/api/treasury/accounts?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Conta eliminada com sucesso!');
                fetchAccounts();
            } else {
                toast.error('Erro ao eliminar.');
            }
        } catch (error) {
            toast.error('Erro ao eliminar.');
        }
    };

    const filteredAccounts = accounts.filter(acc =>
        acc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.bankName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Landmark}
                title="Contas & Instituições"
                subtitle="Gestão de Contas Bancárias e Caixas Físicos"
                breadcrumb={['Finanças', 'Tesouraria', 'Contas']}
                statusText="Banking Active"
                statusOk={true}
                onRefresh={fetchAccounts}
                loading={loading}
            />

            <FilterBar totalRecords={filteredAccounts.length} onSearchChange={setSearchTerm}>
                <ActionButton icon={Plus} label="Nova Conta" variant="primary" onClick={() => router.push('/tesouraria/contas/novo')} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1400px] mx-auto space-y-3">

                    {/* KPI Dashboard */}
                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-2 lg:grid-cols-4 divide-x divide-[#C8D1D9] shadow-sm mb-4">
                        <KPIItem
                            label="Saldo Total Disponível"
                            value={formatCurrency(totalBalance)}
                            highlight
                        />
                        <KPIItem
                            label="Contas Registradas"
                            value={accounts.length}
                        />
                        <KPIItem
                            label="Contas Bancárias"
                            value={accounts.filter(a => a.type === 'BANK').length}
                        />
                        <KPIItem
                            label="Caixas Físicos"
                            value={accounts.filter(a => a.type === 'CASH').length}
                        />
                    </div>

                    {/* Table Area */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                        <ERPTable
                            headers={['Instituição / Nome', 'Tipo', 'Saldo Atual', 'Atualização', 'Ações']}
                            loading={loading}
                        >
                            {filteredAccounts.map((acc, i) => (
                                <tr key={acc.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                    <td className="px-3 py-3 border-r border-slate-100 items-center gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-50 border border-blue-100 flex justify-center items-center text-[#003366]">
                                                {acc.type === 'BANK' ? <Landmark size={16} /> : <Wallet size={16} />}
                                            </div>
                                            <div>
                                                <div className="font-bold text-[#003366] text-xs uppercase">{acc.name}</div>
                                                <div className="text-[9px] text-slate-500 font-medium">{acc.bankName} • {acc.accountNumber}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-center">
                                        <StatusBadge
                                            status={acc.type === 'BANK' ? 'info' : 'warning'}
                                            label={acc.type === 'BANK' ? 'CONTA BANCÁRIA' : 'CAIXA FÍSICO'}
                                        />
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        <span className="font-black text-sm text-slate-800 font-mono tracking-tight">
                                            {formatCurrency(acc.balance)}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                        Data do Dia
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() => router.push(`/tesouraria/contas/editar?id=${acc.id}`)}
                                                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-[#003366] transition-colors"
                                                title="Editar"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                onClick={() => deleteAccount(acc.id)}
                                                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors"
                                                title="Apagar"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!loading && filteredAccounts.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center">
                                        <Building2 size={32} className="mx-auto text-slate-200 mb-3" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nenhuma conta cadastrada</p>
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
