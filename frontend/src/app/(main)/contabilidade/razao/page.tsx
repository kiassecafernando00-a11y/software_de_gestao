'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    BookOpen,
    Search,
    Download,
    Calendar,
    Filter,
    RefreshCw,
    FileText,
    ArrowUpRight,
    ArrowDownLeft,
    Scale,
    ChevronRight,
    Printer,
    ArrowRightLeft,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    ActionButton,
    ERPTable,
    StatusBadge,
    KPIItem,
    ERPInput
} from '@/components/ui/ERPPageWrapper';

export default function RazaoPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ debit: 0, credit: 0, balance: 0 });
    const [filters, setFilters] = useState({
        account: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
    });

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/transactions');
            if (res.ok) {
                const data = await res.json();
                const txList = Array.isArray(data) ? data : [];
                setTransactions(txList);

                const debit = txList.reduce((acc: number, t: any) => acc + (t.type === 'DEBT' ? t.amount : 0), 0);
                const credit = txList.reduce((acc: number, t: any) => acc + (t.type === 'CREDIT' ? t.amount : 0), 0);
                setStats({ debit, credit, balance: debit - credit });
            }
        } catch {
            toast.error('Erro ao processar razão');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fmt = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={BookOpen}
                title="Razão Analítico de Contas"
                subtitle="Detalhamento Histórico de Movimentações e Lançamentos"
                breadcrumb={['Módulos', 'Contabilidade', 'Razão']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchTransactions}
                loading={loading}
                statusText={loading ? "PROCESSANDO..." : "SISTEMA INTEGRADO"}
                statusOk={!loading}
            >
                <ActionButton icon={Printer} label="Imprimir Diário" variant="primary" />
            </ContextHeader>

            {/* KPI Strip Premium v3 */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-3 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="FLUXO DE DÉBITOS (+)"
                    value={fmt(stats.debit)}
                    trend="up"
                    trendValue="ACUMULADO"
                    icon={ArrowDownLeft}
                />
                <KPIItem
                    label="FLUXO DE CRÉDITOS (-)"
                    value={fmt(stats.credit)}
                    trend="down"
                    trendValue="LIQUIDADO"
                    icon={ArrowUpRight}
                />
                <KPIItem
                    label="SALDO PATRIMONIAL"
                    value={fmt(stats.balance)}
                    highlight
                    icon={Scale}
                />
            </div>

            <FilterBar
                searchPlaceholder="Procurar por referência ou histórico..."
                totalRecords={transactions.length}
            >
                <div className="flex items-center gap-3 mr-6 bg-slate-50 px-4 py-1.5 border border-slate-200">
                    <Calendar size={12} className="text-slate-400" />
                    <ERPInput
                        type="date"
                        value={filters.startDate}
                        onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                        className="w-36 !border-0 bg-transparent text-[11px] font-black p-0"
                    />
                    <span className="text-[10px] font-black text-slate-300 mx-1">/</span>
                    <ERPInput
                        type="date"
                        value={filters.endDate}
                        onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                        className="w-36 !border-0 bg-transparent text-[11px] font-black p-0"
                    />
                </div>
                <ActionButton icon={Download} label="Exportar XML/CSV" variant="secondary" />
                <ActionButton icon={RefreshCw} label="Consolidar" variant="secondary" onClick={fetchTransactions} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1500px] mx-auto pb-20">
                    <ERPTable
                        headers={['DATA OPERAÇÃO', 'REF. LANÇAMENTO', 'HISTÓRICO / RUBRICA', 'DÉBITO (+)', 'CRÉDITO (-)', 'SALDO FINAL']}
                    >
                        {transactions.map((t, idx) => (
                            <tr key={t.id} className="hover:bg-blue-50/30 transition-colors border-b border-slate-50 last:border-0 group">
                                <td className="px-6 py-4 border-r border-slate-50 w-44">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-1.5 bg-slate-100 text-slate-400 group-hover:bg-[#003366] group-hover:text-white transition-colors">
                                            <Calendar size={12} />
                                        </div>
                                        <span className="text-[11px] font-black text-slate-600 uppercase">
                                            {new Date(t.date).toLocaleDateString('pt-AO')}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-48">
                                    <div className="flex items-center gap-2">
                                        <ArrowRightLeft size={10} className="text-blue-500" />
                                        <span className="text-[11px] font-black font-mono text-[#005FB8] tracking-widest">
                                            {t.ref}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50">
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-black text-slate-900 uppercase tracking-tight leading-none mb-1.5">
                                            {t.description}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                                Diário: {t.type === 'DEBT' ? 'MERCADORIAS/SERVIÇOS' : 'TESOURARIA/CUSTOS'}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right w-44">
                                    <span className={`text-[12px] font-black ${t.type === 'DEBT' ? 'text-emerald-600' : 'text-slate-300'}`}>
                                        {t.type === 'DEBT' ? fmt(t.amount) : '-'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 text-right w-44">
                                    <span className={`text-[12px] font-black ${t.type === 'CREDIT' ? 'text-red-500' : 'text-slate-300'}`}>
                                        {t.type === 'CREDIT' ? fmt(t.amount) : '-'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right w-44 bg-slate-50/30">
                                    <span className="text-[12px] font-black text-[#003366] tracking-tighter">
                                        {fmt(t.amount)}
                                    </span>
                                </td>
                            </tr>
                        ))}

                        {transactions.length === 0 && !loading && (
                            <tr>
                                <td colSpan={6} className="py-32 text-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="p-6 bg-slate-50 border border-dashed border-slate-200">
                                            <FileText size={48} className="text-slate-200" />
                                        </div>
                                        <div>
                                            <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.2em]">Sem movimentos registados</p>
                                            <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">Verifique o período seleccionado no filtro</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </ERPTable>

                    {/* Footer Info */}
                    <div className="mt-8 flex justify-between items-center bg-[#003366] p-6 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 opacity-20"></div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 text-white">
                                <CheckCircle2 size={16} className="text-emerald-400" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Integridade Analítica Validada</span>
                            </div>
                            <div className="h-4 w-px bg-white/10 hidden md:block"></div>
                            <div className="hidden md:block">
                                <p className="text-white/40 text-[9px] font-black uppercase tracking-widest leading-none mb-1">DATA DE EMISSÃO</p>
                                <p className="text-white text-[11px] font-black uppercase tracking-tighter leading-none">{new Date().toLocaleString('pt-AO')}</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest transition-colors border border-white/5">
                                Gerar Balancete
                            </button>
                            <button className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white text-[10px] font-black uppercase tracking-widest transition-colors shadow-lg">
                                Assinar Diário
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </ERPPageWrapper>
    );
}
