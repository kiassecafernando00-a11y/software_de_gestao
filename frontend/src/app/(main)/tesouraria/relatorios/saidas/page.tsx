'use client';

import { useState, useEffect } from 'react';
import {
    TrendingDown,
    Download,
    Calendar,
    RefreshCw,
    Activity,
    Building2,
    Zap,
    PieChart,
    ChevronRight,
    ArrowUpRight,
    SearchX
} from 'lucide-react';
import {
    ContextHeader,
    KPIItem,
    SectionHeader,
    ActionButton,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export default function OutgoingsReportPage() {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/reports/outgoings');
            if (res.ok) {
                const data = await res.json();
                setExpenses(data.transactions || []);
                setTotal(data.total || 0);
            }
        } catch (error) {
            toast.error('Erro ao carregar relatório de saídas.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    const catStats = {
        fornecedores: expenses.filter(e => e.category === 'fornecedor').reduce((a, b) => a + b.amount, 0),
        fixos: expenses.filter(e => e.category !== 'fornecedor').reduce((a, b) => a + b.amount, 0)
    };

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9]">
            <ContextHeader
                icon={TrendingDown}
                title="Relatório de Saídas"
                subtitle="Registo Detalhado de Passivo Liquidado e Custos Operacionais"
                breadcrumb={['Tesouraria', 'Relatórios', 'Saídas']}
                onRefresh={fetchExpenses}
                loading={loading}
            />

            {/* KPI Strip */}
            <div className="flex bg-white border-b border-[#C8D1D9] divide-x divide-[#C8D1D9]">
                <KPIItem label="Total de Saídas" value={formatCurrency(total)} highlight />
                <KPIItem label="Transacções" value={expenses.length} trend="neutral" trendValue="Referência" />
                <KPIItem label="Média por Saída" value={expenses.length ? formatCurrency(total / expenses.length) : '0,00'} />
                <div className="flex-1" />
                <div className="p-4 px-6 flex gap-2">
                    <ActionButton icon={Download} label="Exportar CSV" variant="secondary" />
                </div>
            </div>

            <div className="flex-1 overflow-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Main List */}
                    <div className="lg:col-span-8 flex flex-col gap-4">
                        <SectionHeader icon={Activity} title="Registos de Transacções" subtitle="Fluxo de Caixa Negativo" />

                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden">
                            <table className="erp-table">
                                <thead>
                                    <tr>
                                        <th>Data/Hora</th>
                                        <th>Descrição / Finalidade</th>
                                        <th>Categoria</th>
                                        <th className="text-right">Valor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={4} className="py-20 text-center"><RefreshCw className="animate-spin text-[#003366] mx-auto" /></td></tr>
                                    ) : expenses.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-20 text-center">
                                                <div className="flex flex-col items-center gap-2 text-slate-400">
                                                    <SearchX size={32} />
                                                    <p className="text-[10px] font-black uppercase tracking-widest">Sem movimentos registrados</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        expenses.map((exp) => (
                                            <tr key={exp.id} className="group">
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={12} className="text-slate-400" />
                                                        <span className="font-bold text-slate-700">{new Date(exp.date).toLocaleDateString()}</span>
                                                    </div>
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter ml-5">Ref: {exp.id.slice(0, 8).toUpperCase()}</span>
                                                </td>
                                                <td>
                                                    <p className="font-bold text-slate-800 uppercase text-[10px] tracking-tight">{exp.description || 'Liquidado'}</p>
                                                    <span className="text-[9px] text-slate-400 font-bold uppercase">{exp.paymentMethod}</span>
                                                </td>
                                                <td>
                                                    <StatusBadge status="error" label={exp.category?.replace('_', ' ') || 'Outros'} />
                                                </td>
                                                <td className="text-right">
                                                    <span className="text-sm font-black text-red-600 tracking-tighter">{formatCurrency(exp.amount)}</span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Sidebar Stats */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <div className="bg-white border border-[#C8D1D9] p-6 shadow-sm flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                    <PieChart size={14} className="text-[#003366]" /> Distribuição de Gastos
                                </h4>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 border border-slate-100 flex items-center gap-4 group hover:border-[#003366] transition-all cursor-default">
                                    <div className="p-3 bg-blue-100 text-blue-600">
                                        <Building2 size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Fornecedores</p>
                                        <p className="text-base font-black text-slate-800 tracking-tighter">{formatCurrency(catStats.fornecedores)}</p>
                                    </div>
                                    <ArrowUpRight size={14} className="text-slate-200" />
                                </div>

                                <div className="p-4 bg-slate-50 border border-slate-100 flex items-center gap-4 group hover:border-red-500 transition-all cursor-default">
                                    <div className="p-3 bg-red-100 text-red-600">
                                        <Zap size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Custos Fixos / Outros</p>
                                        <p className="text-base font-black text-slate-800 tracking-tighter">{formatCurrency(catStats.fixos)}</p>
                                    </div>
                                    <ArrowUpRight size={14} className="text-slate-200" />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 mt-2">
                                <button className="w-full py-3 bg-[#003366] hover:bg-[#002244] text-white text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md">
                                    SOLICITAR AUDITORIA <ChevronRight size={12} strokeWidth={3} />
                                </button>
                            </div>
                        </div>

                        {/* Informação Adicional */}
                        <div className="bg-[#003366] p-6 text-white relative overflow-hidden">
                            <TrendingDown size={120} className="absolute -right-10 -bottom-10 opacity-10 rotate-12" />
                            <h5 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-blue-200">Aviso de Conformidade</h5>
                            <p className="text-[11px] leading-relaxed opacity-80 font-medium">
                                Todos os registos de saída nesta página são passíveis de auditoria pela legislação angolana em vigor (AGT). Certifique-se de anexar os comprovativos no módulo de documentos.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
