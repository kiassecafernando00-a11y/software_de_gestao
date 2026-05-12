'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus, Search, Banknote, ArrowLeft, CheckCircle2,
    Calendar, ArrowRight, RefreshCw, ShieldCheck,
    Zap, ExternalLink, TrendingDown, Building2, User, Clock
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable,
    StatusBadge, KPIItem
} from '@/components/ui/ERPPageWrapper';

export default function SupplierPaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/payments/suppliers');
            if (res.ok) setPayments(await res.json());
        } catch (error) {
            toast.error('Erro ao carregar pagamentos.');
        } finally {
            setLoading(false);
        }
    };

    const filteredPayments = payments.filter(p =>
        p.supplierName.toLowerCase().includes(search.toLowerCase()) ||
        p.invoiceNo.toLowerCase().includes(search.toLowerCase())
    );

    const totalPaid = payments.reduce((acc, curr) => acc + curr.amount, 0);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Banknote}
                title="Pagamentos a Fornecedores"
                subtitle="Gestão de Passivos e Procurement Cashflow"
                breadcrumb={['Finanças', 'Tesouraria', 'Pagamentos', 'Fornecedores']}
                statusText="Active"
                statusOk={true}
                onRefresh={fetchPayments}
                loading={loading}
            />

            <FilterBar totalRecords={filteredPayments.length} onSearchChange={setSearch}>
                <ActionButton icon={Plus} label="Lançar Pagamento" variant="primary" onClick={() => router.push('/tesouraria/pagamentos/fornecedores/novo')} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="max-w-[1400px] mx-auto space-y-3">

                    {/* KPI Dashboard */}
                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 divide-x divide-[#C8D1D9] shadow-sm mb-4">
                        <KPIItem
                            label="Total de Saídas no Mês"
                            value={formatCurrency(totalPaid)}
                            trend="down"
                            trendValue="Saída"
                            highlight
                        />
                        <KPIItem
                            label="Pagamentos Verificados"
                            value={payments.length}
                        />
                    </div>

                    {/* Table Area */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                        <ERPTable
                            headers={['Fornecedor / Entidade', 'Doc Ref.', 'Valor Pago', 'Estado']}
                            loading={loading}
                        >
                            {filteredPayments.map((p, i) => (
                                <tr key={p.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                    <td className="px-3 py-3 border-r border-slate-100 items-center justify-center">
                                        <div className="flex flex-col items-start gap-1">
                                            <div className="flex items-center gap-2 text-[#003366] font-bold text-xs uppercase">
                                                <User size={14} /> {p.supplierName}
                                            </div>
                                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                                                <Clock size={10} /> Pago em {new Date(p.paymentDate).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-center">
                                        <span className="px-2 py-1 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] uppercase rounded-sm tracking-widest">
                                            {p.invoiceNo || 'REF-GERAL'}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-right">
                                        <div className="text-sm font-black tracking-tight font-mono text-[#003366]">
                                            {formatCurrency(p.amount)}
                                        </div>
                                        <div className="text-[9px] font-black uppercase tracking-widest mt-1 text-orange-600">
                                            Débito Realizado
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 border-r border-slate-100 text-center">
                                        <div className="flex justify-center">
                                            <StatusBadge status="verified" text="Confirmado" />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!loading && filteredPayments.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                                        Nenhuma transação de fornecedor registada no sistema.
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
