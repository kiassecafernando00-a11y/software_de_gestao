'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    User, Phone, MapPin, Mail, Calendar, FileText,
    Wrench, ArrowLeft, CreditCard, TrendingUp,
    ShieldAlert, CheckCircle2, DollarSign, ExternalLink,
    Briefcase, Building
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ClientDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [client, setClient] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'invoices' | 'work-orders' | 'payments' | 'debt'>('invoices');

    useEffect(() => {
        if (params?.id) {
            fetch(`/api/clients/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data.error) throw new Error(data.error);
                    setClient(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    toast.error('Erro ao carregar perfil do cliente');
                    setLoading(false);
                });
        }
    }, [params]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 bg-[#f4f7f9]">
            <div className="w-8 h-8 border-2 border-[#003366]/20 border-t-[#003366] rounded-full animate-spin" />
            <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">A Sincronizar Ficha...</p>
        </div>
    );

    if (!client || client.error) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 bg-[#f4f7f9] p-8">
            <ShieldAlert size={48} className="text-red-500/80" />
            <div className="text-center">
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Ficha Não Econtrada</h2>
                <p className="text-slate-500 text-xs mt-1">O registo solicitado não existe ou foi removido do sistema.</p>
            </div>
            <button onClick={() => router.push('/clientes')} className="px-6 py-2 bg-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-widest border border-[#C8D1D9] hover:bg-slate-300 transition-colors mt-4">
                Regressar ao Diretório
            </button>
        </div>
    );

    const formatMoney = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    const tabs = [
        { id: 'invoices', label: 'Histórico de Faturação', icon: FileText },
        { id: 'work-orders', label: 'Ordens de Serviço', icon: Wrench },
        { id: 'payments', label: 'Liquidações', icon: CreditCard },
        { id: 'debt', label: 'Conta Corrente', icon: ShieldAlert },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9]">
            {/* Header Area Premium v2 */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#C8D1D9] shrink-0 shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.push('/clientes')} className="p-2 border border-[#C8D1D9] bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors">
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                Ficha Entidade • {client.type === 'COMPANY' ? 'B2B' : 'B2C'}
                            </span>
                        </div>
                        <h1 className="text-xl font-black text-[#003366] uppercase tracking-tight m-0 leading-none">
                            {client.name}
                        </h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-[#003366]/5 border border-[#003366]/20 text-[#003366] text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                        <Building size={10} /> ID: #{client.id.toString().slice(-6)}
                    </span>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                <div className="max-w-[1200px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">

                    {/* Left Column: Resumo Cliente */}
                    <div className="xl:col-span-4 flex flex-col gap-4 sticky top-0">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                            <div className="p-5 border-b border-[#C8D1D9] bg-slate-50 flex flex-col items-center">
                                <div className="w-16 h-16 bg-[#003366] text-white flex items-center justify-center mb-4 shadow-md border border-[#002244]">
                                    <User size={28} />
                                </div>
                                <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight text-center leading-tight mb-1">{client.name}</h2>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                    {client.type === 'COMPANY' ? 'Pessoa Coletiva' : 'Pessoa Singular'}
                                </p>
                            </div>
                            <div className="p-5 flex flex-col gap-3">
                                <div className="flex items-start gap-3">
                                    <Mail size={14} className="text-[#003366] mt-0.5" />
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Correio Eletrônico</span>
                                        <span className="text-xs font-semibold text-slate-700">{client.email || 'Não Registado'}</span>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Phone size={14} className="text-[#003366] mt-0.5" />
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Telefone</span>
                                        <span className="text-xs font-semibold text-slate-700">{client.phone || 'Não Registado'}</span>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <MapPin size={14} className="text-[#003366] mt-0.5" />
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Sede Físca</span>
                                        <span className="text-[11px] font-medium text-slate-600 leading-snug">{client.address || 'Não Registado'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Financial KPIs */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                            <div className="grid grid-cols-2 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9]">
                                <div className="p-4 flex flex-col items-center justify-center text-center bg-red-50">
                                    <span className="text-[8px] font-black uppercase tracking-widest text-red-600/70 mb-1">Dívida Corrente</span>
                                    <span className="text-sm font-black text-red-700 leading-none">{formatMoney(client.outstandingDebt || 0)}</span>
                                </div>
                                <div className="p-4 flex flex-col items-center justify-center text-center">
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">Limite Crédito</span>
                                    <span className="text-sm font-black text-slate-800 leading-none">{formatMoney(client.creditLimit || 0)}</span>
                                </div>
                            </div>
                            <div className="p-5 flex flex-col items-center justify-center text-center bg-emerald-50 relative overflow-hidden group">
                                <TrendingUp className="absolute -right-4 -bottom-4 text-emerald-600/5 group-hover:scale-110 transition-transform" size={80} />
                                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-700/70 mb-1 z-10">LTV (Volume Vitalício)</span>
                                <span className="text-2xl font-black text-emerald-700 tracking-tight z-10">{formatMoney(client.totalSpent || 0)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Dynamic Content Tabs */}
                    <div className="xl:col-span-8 bg-white border border-[#C8D1D9] shadow-sm flex flex-col min-h-[500px]">
                        <div className="flex border-b border-[#C8D1D9] overflow-x-auto bg-slate-50">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex-1 min-w-[120px] py-3 flex items-center justify-center gap-2 border-r border-[#C8D1D9] last:border-r-0 transition-colors ${activeTab === tab.id
                                        ? 'bg-white border-b-2 border-b-[#003366] text-[#003366]'
                                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                        }`}
                                >
                                    <tab.icon size={12} className={activeTab === tab.id ? "text-[#003366]" : "text-slate-400"} />
                                    <span className="text-[9px] font-black uppercase tracking-widest leading-none mt-0.5">{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 p-0 overflow-x-auto">
                            {activeTab === 'invoices' && (
                                client.invoices && client.invoices.length > 0 ? (
                                    <table className="w-full text-left whitespace-nowrap">
                                        <thead className="bg-[#003366] text-white">
                                            <tr>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Documento</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Data</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Valor</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-center">Estado</th>
                                                <th className="px-4 py-2.5 bg-[#002244] w-12 text-center"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#C8D1D9]">
                                            {client.invoices.map((inv: any) => (
                                                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 py-3 text-[11px] font-black text-slate-800 uppercase">#{inv.id}</td>
                                                    <td className="px-4 py-3 text-[10px] font-bold text-slate-500">{new Date(inv.date).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3 text-xs font-bold text-slate-800">{formatMoney(inv.total)}</td>
                                                    <td className="px-4 py-3 flex justify-center">
                                                        <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-widest border ${inv.status === 'PAID'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                                            }`}>
                                                            {inv.status === 'PAID' ? 'LIQUIDADO' : 'PENDENTE'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <Link href={`/fatura/${inv.id}`}>
                                                            <button className="p-1.5 text-slate-400 hover:text-[#003366] hover:bg-slate-100 border border-transparent hover:border-[#C8D1D9] transition-all">
                                                                <ExternalLink size={12} />
                                                            </button>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                                        <FileText size={32} className="opacity-20 mb-3" />
                                        <p className="text-[10px] uppercase font-black tracking-widest">Sem Histórico de Faturação</p>
                                    </div>
                                )
                            )}

                            {activeTab === 'work-orders' && (
                                client.workOrders && client.workOrders.length > 0 ? (
                                    <table className="w-full text-left whitespace-nowrap">
                                        <thead className="bg-[#003366] text-white">
                                            <tr>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Ref. OS</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Data</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Descrição</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-center">Estado</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#C8D1D9]">
                                            {client.workOrders.map((wo: any) => (
                                                <tr key={wo.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 py-3 text-[11px] font-black text-slate-800 uppercase">#{wo.id}</td>
                                                    <td className="px-4 py-3 text-[10px] font-bold text-slate-500">{new Date(wo.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3 text-[11px] font-medium text-slate-600 truncate max-w-[200px]">{wo.description}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className="px-2 py-0.5 bg-[#003366]/5 border border-[#003366]/20 text-[#003366] text-[8px] font-black uppercase tracking-widest">
                                                            {wo.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                                        <Wrench size={32} className="opacity-20 mb-3" />
                                        <p className="text-[10px] uppercase font-black tracking-widest">Sem Ordens de Serviço</p>
                                    </div>
                                )
                            )}

                            {activeTab === 'payments' && (
                                client.transactions && client.transactions.length > 0 ? (
                                    <table className="w-full text-left whitespace-nowrap">
                                        <thead className="bg-[#003366] text-white">
                                            <tr>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Data Trans.</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Referência Documental</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Forma Pag.</th>
                                                <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-right">Valor Creditado</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#C8D1D9]">
                                            {client.transactions.map((tx: any) => (
                                                <tr key={tx.id} className="hover:bg-emerald-50/50 transition-colors">
                                                    <td className="px-4 py-3 text-[10px] font-bold text-slate-500">{new Date(tx.date).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3">
                                                        {tx.invoice ? (
                                                            <Link href={`/fatura/${tx.invoice.id}`} className="text-[#005FB8] hover:underline hover:text-[#003366] text-[11px] font-black flex items-center gap-1 w-max">
                                                                FT {tx.invoice.invoiceNo || `#${tx.invoice.id}`} <ExternalLink size={10} />
                                                            </Link>
                                                        ) : <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">AVULSO/ADIANTAMENTO</span>}
                                                    </td>
                                                    <td className="px-4 py-3 text-[10px] font-black text-slate-600 uppercase tracking-widest">{tx.paymentMethod}</td>
                                                    <td className="px-4 py-3 text-right">
                                                        <span className="text-xs font-black text-emerald-600">+{formatMoney(tx.amount)}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                                        <CreditCard size={32} className="opacity-20 mb-3" />
                                        <p className="text-[10px] uppercase font-black tracking-widest">Sem Registos de Tesouraria</p>
                                    </div>
                                )
                            )}

                            {activeTab === 'debt' && (
                                <div className="p-0">
                                    {(client.invoices && client.invoices.filter((i: any) => i.status !== 'PAID' && i.status !== 'CANCELLED').length > 0) ? (
                                        <table className="w-full text-left whitespace-nowrap">
                                            <thead className="bg-[#003366] text-white">
                                                <tr>
                                                    <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Documento</th>
                                                    <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest">Vencimento</th>
                                                    <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-right">Global</th>
                                                    <th className="px-4 py-2.5 text-[9px] font-black uppercase tracking-widest text-right text-amber-200">Falta Pagar</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#C8D1D9]">
                                                {client.invoices.filter((i: any) => i.status !== 'PAID' && i.status !== 'CANCELLED').map((inv: any) => (
                                                    <tr key={inv.id} className="hover:bg-red-50/50 transition-colors">
                                                        <td className="px-4 py-3 text-[11px] font-black text-slate-800 uppercase">#{inv.id}</td>
                                                        <td className="px-4 py-3 text-[10px] font-bold text-red-600">
                                                            {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : 'A PRONTO / IMEDIATO'}
                                                        </td>
                                                        <td className="px-4 py-3 text-[11px] font-medium text-slate-600 text-right">{formatMoney(inv.total)}</td>
                                                        <td className="px-4 py-3 text-right">
                                                            <span className="text-xs font-black text-red-600">
                                                                {formatMoney(inv.total - (inv.paidAmount || 0))}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center p-12 text-emerald-600/60 bg-emerald-50/30">
                                            <CheckCircle2 size={32} className="mb-3" />
                                            <p className="text-[10px] uppercase font-black tracking-widest">Regularizado. Sem Pendências.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

