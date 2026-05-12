'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    FileWarning, ArrowLeft, Search, Calendar,
    AlertTriangle, TrendingUp, Users, Mail,
    Phone, MoreVertical, CheckCircle2, Clock, Filter
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader, KPIItem } from '@/components/ui/ERPPageWrapper';

interface UnpaidInvoice {
    id: string;
    documentRef: string;
    clientName: string;
    clientContact: string;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    dueDate: string;
    isOverdue: boolean;
    daysOverdue: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export default function DebtCollectionPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<UnpaidInvoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [riskFilter, setRiskFilter] = useState<'ALL' | 'LOW' | 'MEDIUM' | 'HIGH'>('ALL');
    const [activeMenu, setActiveMenu] = useState<string | null>(null);

    useEffect(() => {
        fetchUnpaidInvoices();
    }, []);

    const fetchUnpaidInvoices = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/invoices/unpaid');
            if (res.ok) {
                const data = await res.json();
                setInvoices(data);
            }
        } catch (error) {
            toast.error('Erro ao carregar faturas pendentes');
        } finally {
            setLoading(false);
        }
    };

    const onSendNotice = async (invoiceId: string, clientName: string) => {
        const promise = new Promise((resolve) => setTimeout(resolve, 1500));
        toast.promise(promise, {
            loading: `A enviar aviso para ${clientName}...`,
            success: `Aviso enviado com sucesso para ${clientName}`,
            error: 'Erro ao enviar aviso',
        });
    };

    const onRecordPayment = (id: string) => {
        router.push(`/tesouraria/cobrancas/notas?invoiceId=${id}`);
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.documentRef.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRisk = riskFilter === 'ALL' || inv.riskLevel === riskFilter;
        return matchesSearch && matchesRisk;
    });

    const metrics = {
        totalDebt: filteredInvoices.reduce((acc, curr) => acc + curr.pendingAmount, 0),
        debtorCount: new Set(filteredInvoices.map(inv => inv.clientName)).size,
        overdueCount: filteredInvoices.filter(inv => inv.isOverdue).length,
        highRiskAmount: filteredInvoices.filter(inv => inv.riskLevel === 'HIGH').reduce((acc, curr) => acc + curr.pendingAmount, 0)
    };

    const getRiskColors = (level: string) => {
        switch (level) {
            case 'HIGH': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
            case 'MEDIUM': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
            default: return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={FileWarning}
                title="Notas de Cobrança"
                subtitle="Gestão de pendentes e análise de risco de crédito"
                breadcrumb={['Finanças', 'Tesouraria', 'Cobranças']}
                statusText="Atualizado"
                statusOk={true}
                onRefresh={fetchUnpaidInvoices}
                loading={loading}
            />

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="max-w-[1400px] mx-auto flex flex-col gap-4">

                    {/* KPI Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPIItem
                            label="Total em Dívida"
                            value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(metrics.totalDebt)}
                            icon={TrendingUp}
                            trend="up"
                        />
                        <KPIItem
                            label="Clientes Devedores"
                            value={metrics.debtorCount.toString()}
                            icon={Users}
                            trend="neutral"
                        />
                        <KPIItem
                            label="Docs Vencidos"
                            value={metrics.overdueCount.toString()}
                            icon={AlertTriangle}
                            trend={metrics.overdueCount > 0 ? "down" : "neutral"}
                        />
                        <KPIItem
                            label="Risco Elevado"
                            value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(metrics.highRiskAmount)}
                            icon={FileWarning}
                            trend={metrics.highRiskAmount > 0 ? "down" : "neutral"}
                        />
                    </div>

                    {/* Filter Bar Replica */}
                    <div className="flex items-center gap-3 p-3 bg-white border border-[#C8D1D9] rounded-sm shadow-sm shrink-0">
                        <div className="relative flex-1 max-w-[300px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Pesquisar cliente ou ref..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full h-9 pl-9 pr-3 text-sm text-[#003366] font-medium border border-slate-200 rounded-sm focus:outline-none focus:border-[#003366] transition-colors"
                            />
                        </div>

                        <select
                            value={riskFilter}
                            onChange={(e) => setRiskFilter(e.target.value as any)}
                            className="h-9 px-3 text-sm text-[#003366] font-bold border border-slate-200 rounded-sm focus:outline-none focus:border-[#003366] bg-slate-50 min-w-[150px]"
                        >
                            <option value="ALL">Todos os Riscos</option>
                            <option value="HIGH">Alto Risco</option>
                            <option value="MEDIUM">Risco Médio</option>
                            <option value="LOW">Baixo Risco</option>
                        </select>
                    </div>

                    {/* Invoices List */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm rounded-none overflow-hidden flex flex-col relative">
                        <div className="overflow-x-auto min-h-[400px]">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#f0f4f8] border-b border-[#C8D1D9] text-[10px] uppercase tracking-widest text-[#003366] font-black">
                                        <th className="py-4 px-6 font-bold whitespace-nowrap">Cliente / Proposta</th>
                                        <th className="py-4 px-6 font-bold whitespace-nowrap">Vencimento</th>
                                        <th className="py-4 px-6 font-bold whitespace-nowrap">Atraso</th>
                                        <th className="py-4 px-6 font-bold whitespace-nowrap text-right">Valor Pendente (AOA)</th>
                                        <th className="py-4 px-6 font-bold whitespace-nowrap text-center">Risco</th>
                                        <th className="py-4 px-6 font-bold whitespace-nowrap text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center text-slate-400 text-sm font-medium">
                                                <Clock size={32} className="animate-spin mx-auto mb-3 opacity-50 text-[#003366]" />
                                                A consultar relatórios de inadimplência...
                                            </td>
                                        </tr>
                                    ) : filteredInvoices.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-12 text-center text-slate-500 text-sm font-medium bg-slate-50/50">
                                                Sem registos de dívida pendente.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredInvoices.map((inv) => {
                                            const riskClass = getRiskColors(inv.riskLevel);
                                            return (
                                                <tr key={inv.id} className="border-b border-slate-100 hover:bg-[#f8fafc] transition-colors group">
                                                    <td className="py-3 px-6">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-[#003366]">{inv.clientName}</span>
                                                            <span className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                                                                <Mail size={12} /> {inv.clientContact}
                                                            </span>
                                                            <span className="text-[10px] font-black uppercase text-[#003366] mt-1 tracking-widest">{inv.documentRef}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-6">
                                                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                                                            <Calendar size={14} className="text-slate-400" />
                                                            {new Date(inv.dueDate).toLocaleDateString('pt-PT')}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-6">
                                                        <span className={`text-xs font-bold ${inv.isOverdue ? 'text-red-600' : 'text-emerald-600'}`}>
                                                            {inv.daysOverdue <= 0 ? 'Em Dia' : `${inv.daysOverdue} dias`}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-6 text-right">
                                                        <div className="flex flex-col items-end">
                                                            <span className="text-sm font-black font-mono tracking-tight text-[#003366]">
                                                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(inv.pendingAmount)}
                                                            </span>
                                                            <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                                                PAGO: {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(inv.paidAmount)}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-6 text-center">
                                                        <span className={`inline-flex items-center justify-center px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-sm border ${riskClass.bg} ${riskClass.text} ${riskClass.border}`}>
                                                            {inv.riskLevel}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-6 text-right relative">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => onSendNotice(inv.id, inv.clientName)}
                                                                className="h-8 px-3 inline-flex items-center gap-1.5 bg-[#003366] hover:bg-[#002244] text-white text-[10px] font-black rounded-sm transition-colors shadow-sm disabled:opacity-50"
                                                            >
                                                                <Mail size={12} /> AVISO
                                                            </button>

                                                            <div className="relative">
                                                                <button
                                                                    onClick={() => setActiveMenu(activeMenu === inv.id ? null : inv.id)}
                                                                    className="h-8 w-8 inline-flex items-center justify-center bg-white border border-slate-200 text-slate-500 hover:text-[#003366] hover:bg-slate-50 hover:border-slate-300 rounded-sm transition-colors"
                                                                >
                                                                    <MoreVertical size={14} />
                                                                </button>

                                                                {activeMenu === inv.id && (
                                                                    <>
                                                                        <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)}></div>
                                                                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 shadow-lg rounded-sm py-1 z-20">
                                                                            <button
                                                                                onClick={() => { setActiveMenu(null); toast.info('Visualizando documento...'); }}
                                                                                className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-[#003366] transition-colors"
                                                                            >
                                                                                Visualizar Detalhes
                                                                            </button>
                                                                            <button
                                                                                onClick={() => { setActiveMenu(null); onRecordPayment(inv.id); }}
                                                                                className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-[#003366] transition-colors"
                                                                            >
                                                                                Registar Liquidação
                                                                            </button>
                                                                            <div className="h-px bg-slate-100 my-1"></div>
                                                                            <button
                                                                                onClick={() => { setActiveMenu(null); onSendNotice(inv.id, inv.clientName); }}
                                                                                className="w-full text-left px-4 py-2 text-xs font-bold text-[#003366] hover:bg-slate-50 transition-colors"
                                                                            >
                                                                                Enviar SMS de Lembrete
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
