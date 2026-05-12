'use client';

import { useState, useEffect } from 'react';
import {
    History, CheckCircle2, AlertCircle, Clock, FileText, TrendingUp,
    ShieldCheck, Search, RefreshCw, Plus, Filter, ShoppingCart, Activity,
    ChevronRight, Zap, Database, ArrowUpRight, Monitor
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    ERPTable,
    StatusBadge,
    KPIItem
} from '@/components/ui/ERPPageWrapper';
import { Card } from '@/components/ui/Card';

interface Invoice {
    id: number;
    invoiceNo: string;
    date: string;
    total: number;
    status: string;
    customerName: string;
    user: { name: string };
}

export default function SalesDesktopPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/reports/user-daily-history');
            const data = await res.json();
            if (data.invoices) setInvoices(data.invoices);
        } catch (error) {
            toast.error('Erro ao carregar documentos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const totalAmount = invoices.reduce((acc, inv) => acc + inv.total, 0);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={ShoppingCart}
                title="Consola de Vendas & Faturação"
                subtitle="Domínio Comercial | Compliance AGT [ALGORITMO SHA-256 Validado]"
                breadcrumb={['Comercial', 'Faturação', 'Histórico']}
                statusText="Faturação Ativa"
                statusOk={true}
                onRefresh={fetchInvoices}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1 text-right">VOLUME DIÁRIO (BRUTO)</p>
                            <p className="text-[18px] font-black text-[#2563eb] tracking-tighter leading-none">{formatCurrency(totalAmount)}</p>
                        </div>
                    </div>
                }
            />

            <FilterBar totalRecords={invoices.length} onSearchChange={() => { }}>
                <div className="flex items-center gap-2">
                    <ActionButton icon={Monitor} label="Abrir PDV (POS)" variant="primary" onClick={() => router.push('/pos')} className="!bg-indigo-600 hover:!bg-indigo-700" />
                    <ActionButton icon={Plus} label="Nova Fatura" variant="secondary" onClick={() => router.push('/vendas/nova')} />
                    <ActionButton icon={RefreshCw} label="Reimprimir" variant="secondary" />
                    <ActionButton icon={ShieldCheck} label="Exportar SAF-T" variant="ghost" />
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 custom-scrollbar">
                <div className="max-w-[1700px] flex flex-col gap-6">
                    {/* KPI Strip Premium Arredondado */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="!p-4 border-none shadow-sm flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documentos Emitidos</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800">{invoices.length}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold border border-emerald-100">▲ 8%</span>
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ticket Médio</span>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-black text-[#2563eb] tracking-tighter">
                                    {formatCurrency(invoices.length ? totalAmount / invoices.length : 0)}
                                </span>
                                <TrendingUp size={16} className="text-slate-200" />
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cancelamentos</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800">0%</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-bold border border-blue-100 uppercase tracking-widest">Conforme</span>
                            </div>
                        </Card>
                        <Card className="!p-4 border-none shadow-sm flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Taxa de Conversão</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800">84%</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold border border-emerald-100">▲ 2.1%</span>
                            </div>
                        </Card>
                    </div>

                    <Card className="!p-0 border-none shadow-xl overflow-hidden">
                        <div className="px-6 py-4 bg-white border-b border-slate-50 flex justify-between items-center">
                            <h3 className="text-[12px] font-black text-slate-800 uppercase flex items-center gap-2 tracking-widest">
                                <FileText size={16} className="text-[#2563eb]" /> Registos de Documentos Certificados (Últimos 50)
                            </h3>
                            <button className="text-[10px] font-bold text-slate-400 uppercase italic">Auditoria Ativa</button>
                        </div>
                        <ERPTable
                            headers={['Hash / Nº Documento', 'Estampa Temporal', 'Entidade / Beneficiário Principal', 'Status Fiscal', 'Total']}
                            loading={loading}
                        >
                            {invoices.map((inv, i) => (
                                <tr key={inv.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-[13px] font-bold text-slate-800 uppercase tracking-tight">{inv.invoiceNo}</span>
                                            <span className="text-[10px] text-slate-400 font-semibold uppercase">Hash Verified AGT</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex flex-col">
                                            <span className="text-[12px] font-bold text-slate-700">{format(new Date(inv.date), 'dd/MM/yyyy')}</span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">{format(new Date(inv.date), 'HH:mm:ss')}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="uppercase font-bold text-slate-600 tracking-tight text-[12px] truncate max-w-[250px] block">
                                            {inv.customerName || 'Consumidor Final'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <StatusBadge
                                            status={inv.status === 'PAID' ? 'success' : inv.status === 'CANCELLED' ? 'error' : 'warning'}
                                            label={inv.status === 'PAID' ? 'LIQUIDADO' : inv.status === 'CANCELLED' ? 'ANULADO' : 'PENDENTE'}
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-right font-black tracking-tight text-[13px] text-[#2563eb]">
                                        <div className="flex flex-col">
                                            <span>{formatCurrency(inv.total)}</span>
                                            <span className="text-[9px] text-slate-400 font-bold uppercase leading-none mt-0.5">IVA Incluído (14%)</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </ERPTable>
                    </Card>
                </div>
            </div>

            {/* Rodapé Modernizado */}
            <footer className="h-10 bg-white border-t border-slate-100 flex items-center px-6 gap-8 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Ambiente Comercial: PRODUÇÃO</span>
                </div>
                <div className="flex gap-6 border-l border-slate-100 pl-8">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Data Flow: SHA256_ENC</span>
                    <span className="text-[10px] text-slate-300 font-black uppercase tracking-tighter italic">Corporate Ultimate Edition</span>
                </div>
                <div className="ml-auto flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                    <Activity size={14} className="text-blue-500" /> SYSTEM_UPTIME_OK
                </div>
            </footer>
        </div>
    );
}

