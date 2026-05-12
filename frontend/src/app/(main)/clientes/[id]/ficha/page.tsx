'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    User, Mail, Phone, MapPin,
    CreditCard, History, ArrowLeft,
    AlertCircle, CheckCircle2, Clock,
    TrendingUp, FileText, Printer,
    Briefcase,
    BadgeAlert,
    ExternalLink,
    Calendar,
    Settings,
    Edit3
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export default function FichaClientePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [client, setClient] = useState<any>(null);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id]);

    async function fetchData() {
        try {
            const [clientRes, invoicesRes] = await Promise.all([
                fetch(`/api/clients/${id}`).then(res => res.json()),
                fetch(`/api/invoices?clientId=${id}`).then(res => res.json())
            ]);

            setClient(clientRes);

            // Calculate Stats
            const totalInvoices = invoicesRes.length;
            const paidInvoices = invoicesRes.filter((i: any) => i.status === 'PAID').length;
            const pendingInvoices = invoicesRes.filter((i: any) => i.status === 'PENDING').length;
            const totalSpent = invoicesRes.reduce((acc: number, i: any) => acc + i.total, 0);

            setStats({
                totalInvoices,
                paidInvoices,
                pendingInvoices,
                totalSpent,
                invoices: invoicesRes
            });
        } catch (error) {
            console.error(error);
            toast.error('Erro ao carregar ecossistema do cliente');
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Gerando Dossier...</p>
        </div>
    );

    if (!client) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <BadgeAlert size={64} className="text-red-500/50 mb-4" />
            <h2 className="text-2xl font-black text-white italic">Base de Dados Inacessível</h2>
            <p className="text-slate-500 mt-2">O cliente solicitado não reside nos registos actuais.</p>
            <Button onClick={() => router.back()} className="mt-8 bg-white/5 text-white rounded-xl">Regressar</Button>
        </div>
    );

    const creditUtilization = client.creditLimit > 0
        ? ((client.creditBalance || 0) / client.creditLimit) * 100
        : 0;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Premium Header */}
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.back()}
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-[24px] transition-all group"
                    >
                        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Corporate Dossier</span>
                            <div className="h-[1px] w-8 bg-blue-500/30"></div>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter m-0 flex items-center gap-4">
                            {client.name} <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button className="bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl px-6 py-6 h-auto font-black text-[10px] uppercase tracking-widest border border-white/5">
                        <Printer size={18} className="mr-2" /> PDF Profile
                    </Button>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-8 py-6 h-auto font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-900/20">
                        <Edit3 size={18} className="mr-2" /> Actualizar Dados
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Information Grid - Left */}
                <div className="lg:col-span-4 space-y-8">
                    {/* Identity Card */}
                    <Card className="glass p-8 rounded-[40px] border-white/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Briefcase size={120} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 rounded-[22px] bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-blue-900/40">
                                    <User size={32} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-white m-0">Identidade Fiscal</h3>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${client.type === 'COMPANY' ? 'text-indigo-400' : 'text-blue-400'}`}>
                                        {client.type === 'COMPANY' ? 'Pessoa Colectiva' : 'Pessoa Particular'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col gap-1">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Número de Contribuinte</span>
                                    <span className="font-mono text-base font-black text-slate-200 tracking-wider text-lg">{client.nif || '999999999'}</span>
                                </div>
                                <div className="flex items-center gap-4 text-slate-400 px-1 font-medium text-sm italic">
                                    <Mail size={16} className="text-blue-500/50" /> {client.email || 'servidor@indisponivel.com'}
                                </div>
                                <div className="flex items-center gap-4 text-slate-300 px-1 font-black text-sm">
                                    <Phone size={16} className="text-blue-400" /> {client.phone || '+244 --- --- ---'}
                                </div>
                                <div className="flex items-start gap-4 text-slate-500 px-1 text-xs leading-relaxed">
                                    <MapPin size={16} className="shrink-0 mt-1" /> <span>{client.address || 'Localização geográfica não parametrizada.'}</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Financial Risk & Credit */}
                    <Card className="glass p-8 rounded-[40px] border-white/10 border-l-[12px] border-l-blue-600 shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <CreditCard size={20} className="text-blue-500" />
                                <h3 className="text-base font-black text-white uppercase tracking-widest m-0">Saúde Financeira</h3>
                            </div>
                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black tracking-widest border border-emerald-500/20 italic">SOLVENTE</span>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">
                                    <span>Plafond em Uso</span>
                                    <span className={creditUtilization > 80 ? 'text-red-500' : 'text-blue-400'}>{creditUtilization.toFixed(1)}%</span>
                                </div>
                                <div className="h-3 w-full bg-white/5 rounded-full p-0.5 border border-white/5">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 shadow-lg ${creditUtilization > 85 ? 'bg-gradient-to-r from-red-600 to-rose-400' :
                                                creditUtilization > 50 ? 'bg-gradient-to-r from-amber-500 to-orange-400' :
                                                    'bg-gradient-to-r from-blue-600 to-teal-400'
                                            }`}
                                        style={{ width: `${Math.min(100, creditUtilization)}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group hover:border-red-500/20 transition-all">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Total Devedor</p>
                                    <div className="text-xl font-black text-red-500 tracking-tighter">
                                        {formatCurrency(client.creditBalance || 0)}
                                    </div>
                                </div>
                                <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group hover:border-emerald-500/20 transition-all">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Disponível</p>
                                    <div className="text-xl font-black text-emerald-500 tracking-tighter">
                                        {formatCurrency(Math.max(0, (client.creditLimit || 0) - (client.creditBalance || 0)))}
                                    </div>
                                </div>
                            </div>

                            {client.creditBalance > client.creditLimit && client.creditLimit > 0 && (
                                <div className="mt-4 p-4 bg-red-600/10 border border-red-600/20 rounded-2xl flex items-center gap-4 animate-pulse">
                                    <BadgeAlert size={28} className="text-red-600 shrink-0" />
                                    <p className="text-xs text-red-500 font-black leading-tight">BLOQUEIO AUTOMÁTICO: Limite de crédito excedido. Operações de venda suspensas.</p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Main Stats & History - Right */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Top KPI Strip */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Documentos', val: stats.totalInvoices, color: 'text-slate-300', icon: FileText },
                            { label: 'Liquidados', val: stats.paidInvoices, color: 'text-emerald-500', icon: CheckCircle2 },
                            { label: 'Pendentes', val: stats.pendingInvoices, color: 'text-amber-500', icon: Clock },
                            { label: 'Valor Global', val: formatCurrency(stats.totalSpent), color: 'text-blue-500', icon: TrendingUp },
                        ].map((kpi, idx) => (
                            <div key={idx} className="glass p-6 rounded-[32px] border-white/5 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                                <kpi.icon className="absolute right-[-10px] bottom-[-10px] text-white/[0.03] group-hover:text-white/[0.05] transition-colors" size={60} />
                                <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">{kpi.label}</div>
                                <div className={`text-2xl font-black tracking-tighter ${kpi.color}`}>{kpi.val}</div>
                            </div>
                        ))}
                    </div>

                    {/* Transaction History Section */}
                    <Card className="glass rounded-[40px] border-white/5 overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-8 border-b border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-600/10 text-blue-500 rounded-2xl">
                                    <History size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-white m-0 tracking-tight flex items-center gap-3">Rastreador de Documentos Commercial</h3>
                                    <p className="text-slate-500 text-xs font-medium m-0 mt-1 italic leading-none">Listagem cronológica de facturação e movimentos financeiros.</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 w-full md:w-auto">
                                <select className="bg-slate-900/60 border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-400 p-3 rounded-xl outline-none focus:border-blue-500/30 transition-all flex-1 md:flex-initial">
                                    <option>Fluxo Completo</option>
                                    <option>Facturas de Venda</option>
                                    <option>Recibos / Pagamentos</option>
                                    <option>Orçamentos</option>
                                </select>
                                <Button size="sm" className="bg-white/5 text-slate-500 p-3 h-auto rounded-xl border border-white/5 hover:text-white">
                                    <Settings size={18} />
                                </Button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 border-b border-white/5">
                                    <tr>
                                        <th className="px-8 py-5">Referência</th>
                                        <th className="px-8 py-5">Emissão</th>
                                        <th className="px-8 py-5">Categoria</th>
                                        <th className="px-8 py-5">Valor Bruto</th>
                                        <th className="px-8 py-5 text-center">Estado Auditoria</th>
                                        <th className="px-8 py-5 text-right">Acção</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {stats.invoices.map((inv: any) => (
                                        <tr key={inv.id} className="hover:bg-blue-600/[0.03] transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-black italic text-slate-200 group-hover:text-blue-400 transition-colors uppercase tracking-widest text-xs">
                                                    {inv.invoiceNo || `#IN-${inv.id}`}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                                    <Calendar size={12} className="text-slate-600" /> {formatDate(inv.date)}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-center">
                                                <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${inv.type === 'RECEIPT' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                        inv.type === 'PROFORMA' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                                            'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                    }`}>
                                                    {inv.type}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 font-black text-slate-100 text-sm tracking-tighter">
                                                {formatCurrency(inv.total)}
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center justify-center gap-2">
                                                    {inv.status === 'PAID' ? (
                                                        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20">
                                                            <CheckCircle2 size={12} /> <span className="text-[9px] font-black uppercase tracking-widest">Liquidado</span>
                                                        </div>
                                                    ) : inv.status === 'PENDING' ? (
                                                        <div className="flex items-center gap-2 bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full border border-amber-500/20">
                                                            <Clock size={12} /> <span className="text-[9px] font-black uppercase tracking-widest">Aguardando</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 bg-white/5 text-slate-500 px-3 py-1 rounded-full border border-white/5">
                                                            <AlertCircle size={12} /> <span className="text-[9px] font-black uppercase tracking-widest italic">{inv.status}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => window.open(`/invoices/${inv.id}/print`, '_blank')}
                                                    className="bg-white/5 hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 rounded-xl h-10 w-10 p-0 shadow-inner transition-all"
                                                >
                                                    <ExternalLink size={16} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {stats.invoices.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-8 py-20 text-center">
                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                                                        <History size={32} className="text-slate-800" />
                                                    </div>
                                                    <p className="text-slate-600 font-bold italic text-sm tracking-widest uppercase">Histórico Imaculado (Sem Registos)</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {/* Growth Analytics Micro-Card */}
                    <div className="p-8 bg-blue-600/10 border border-blue-600/20 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
                        <TrendingUp className="absolute right-[-20px] top-[-20px] text-blue-600/5 group-hover:scale-125 transition-transform duration-700" size={150} />
                        <div className="flex items-center gap-6 relative z-10">
                            <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40">
                                <TrendingUp size={28} strokeWidth={3} />
                            </div>
                            <div>
                                <h4 className="text-xl font-black text-white m-0 tracking-tight">Crescimento Projectado</h4>
                                <p className="text-xs text-blue-400 font-medium m-0 mt-1 uppercase tracking-widest">Baseado no histórico dos últimos 30 dias de facturação.</p>
                            </div>
                        </div>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 h-auto rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] relative z-10 shadow-xl shadow-blue-900/30">
                            Ver Analytics Pro
                        </Button>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @keyframes cardSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: cardSlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                
                select option {
                    background-color: #0f172a;
                    color: white;
                }
            `}</style>
        </div>
    );
}
