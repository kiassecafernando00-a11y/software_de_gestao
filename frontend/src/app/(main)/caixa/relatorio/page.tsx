'use client';

import { useState, useEffect } from 'react';
import {
    Lock, Calculator, TrendingUp, TrendingDown, DollarSign, Wallet,
    Printer, CheckCircle2, AlertTriangle, ShieldCheck,
    ArrowRight, Loader2, Activity, History
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ContextHeader } from '@/components/ui/ERPPageWrapper';

const fmtAOA = (v: number) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v);

export default function CaixaRelatorioPage() {
    const router = useRouter();
    const [sessionData, setSessionData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [declaredTotal, setDeclaredTotal] = useState('');
    const [closing, setClosing] = useState(false);

    useEffect(() => { fetchSession(); }, []);

    async function fetchSession() {
        setLoading(true);
        try {
            const res = await fetch('/api/cash-session');
            if (res.ok) {
                const data = await res.json();
                setSessionData(data.session || null);
            }
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }

    async function handleCloseSession() {
        const declared = parseFloat(declaredTotal || '0');
        const expected = sessionData?.currentTotal || 0;
        const diff = declared - expected;
        if (diff < 0) {
            const missing = Math.abs(diff);
            toast.error(`QUEBRA DE CAIXA — Falta ${fmtAOA(missing)}. Registe as saídas em falta antes de encerrar.`);
            return;
        }
        if (!window.confirm('Valores validados. Confirmar encerramento definitivo do turno?')) return;
        setClosing(true);
        try {
            const res = await fetch('/api/cash-session/close', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ declaredTotal: declared }),
            });
            if (res.ok) { toast.success('Auditoria concluída e turno encerrado!'); router.push('/'); router.refresh(); }
            else toast.error('Erro crítico no encerramento.');
        } catch { toast.error('Erro de rede.'); }
        finally { setClosing(false); }
    }

    // ─── Loading State ───────────────────────────────────────────────────
    if (loading) return (
        <div className="flex flex-col h-full bg-[#f0f2f5] items-center justify-center gap-4">
            <div className="w-10 h-10 border-2 border-[#003366]/20 border-t-[#003366] rounded-full animate-spin" />
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sincronizando sessão de caixa...</p>
        </div>
    );

    // ─── No Session ──────────────────────────────────────────────────────
    if (!sessionData) return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Lock}
                title="Fecho de Caixa"
                subtitle="Auditoria — Validação e encerramento de turno"
                breadcrumb={['Sistema', 'Caixa', 'Fecho']}
            />
            <div className="flex-1 flex items-center justify-center">
                <div className="bg-white border border-[#C8D1D9] p-12 max-w-md text-center">
                    <div className="inline-flex p-5 bg-slate-100 border border-[#C8D1D9] text-slate-400 mb-6">
                        <Lock size={36} />
                    </div>
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">Sem Sessão Activa</h2>
                    <p className="text-[10px] text-slate-500 font-medium mb-6">
                        Não existe uma sessão de caixa aberta neste terminal. Aceda ao Dashboard para iniciar um novo turno.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="flex items-center gap-2 px-6 py-2.5 text-[9px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors mx-auto"
                    >
                        Voltar ao Dashboard
                    </button>
                </div>
            </div>
        </div>
    );

    // ─── Difference ──────────────────────────────────────────────────────
    const declared = parseFloat(declaredTotal || '0');
    const difference = declared - (sessionData.currentTotal || 0);
    const isNegative = difference < 0;

    const STATS = [
        { label: 'Fundo Inicial', value: sessionData.initialAmount, icon: Wallet, color: '#003366' },
        { label: 'Movimento Bruto', value: sessionData.totalIncome || 0, icon: TrendingUp, color: '#065f46' },
        { label: 'Despesas do Turno', value: sessionData.totalExpenseCash || 0, icon: TrendingDown, color: '#991b1b' },
        { label: 'Saldo de Gaveta', value: sessionData.currentTotal || 0, icon: DollarSign, color: '#92400e', highlight: true },
    ];

    const CHANNELS = [
        { label: 'Vendas Cash', val: sessionData.totalIncomeCash || 0 },
        { label: 'Multicaixa/POS', val: sessionData.totalIncomeMulticaixa || 0 },
        { label: 'Transferências', val: sessionData.totalIncomeTransfer || 0 },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5] overflow-auto">
            <ContextHeader
                icon={Calculator}
                title="Fecho de Caixa"
                subtitle="Auditoria Certificada — Validação dinâmica de activos circulantes e fluxos de turno"
                breadcrumb={['Sistema', 'Caixa', 'Fecho de Turno']}
                onRefresh={fetchSession}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200">
                        <ShieldCheck size={11} className="text-emerald-600" />
                        <span className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Protocolo AGT</span>
                    </div>
                }
            />

            <div className="flex-1 overflow-auto p-4 space-y-4">

                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {STATS.map((stat, i) => (
                        <div
                            key={i}
                            className={`bg-white border p-4 flex flex-col gap-1 ${stat.highlight ? 'border-amber-300 bg-amber-50' : 'border-[#C8D1D9]'}`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
                                <stat.icon size={14} style={{ color: stat.color }} />
                            </div>
                            <span className={`text-lg font-black font-mono ${stat.highlight ? 'text-amber-700' : 'text-slate-800'}`}>
                                {fmtAOA(stat.value)}
                            </span>
                            {stat.highlight && (
                                <span className="text-[8px] font-black text-amber-600 uppercase tracking-widest">Saldo em Tempo Real</span>
                            )}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

                    {/* Left: Channels + Session Log */}
                    <div className="space-y-4">
                        <div className="bg-white border border-[#C8D1D9]">
                            <div className="px-4 py-2.5 border-b border-[#C8D1D9] bg-[#f7f9fb] flex items-center gap-2">
                                <Activity size={11} className="text-[#003366]" />
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Fluxos por Canal</span>
                            </div>
                            <div className="divide-y divide-[#e8ecf0]">
                                {CHANNELS.map((row, i) => (
                                    <div key={i} className="flex justify-between items-center px-4 py-3">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{row.label}</span>
                                        <span className="font-mono text-xs font-black text-slate-800">{fmtAOA(row.val)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white border border-[#C8D1D9]">
                            <div className="px-4 py-2.5 border-b border-[#C8D1D9] bg-[#f7f9fb] flex items-center gap-2">
                                <History size={11} className="text-[#003366]" />
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Log de Sessão</span>
                            </div>
                            <div className="p-4 space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-emerald-600 border-2 border-emerald-200 mt-1 shrink-0" />
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Abertura do Turno</span>
                                        <span className="text-xs font-bold text-slate-700">
                                            {sessionData.startTime
                                                ? `${new Date(sessionData.startTime).toLocaleDateString('pt-AO')} às ${new Date(sessionData.startTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}`
                                                : 'N/D'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-amber-500 border-2 border-amber-200 mt-1 shrink-0 animate-pulse" />
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Estado</span>
                                        <span className="text-xs font-bold text-amber-700">Em Auditoria Final</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button onClick={() => window.print()} className="w-full flex items-center justify-center gap-2 py-2 border border-[#C8D1D9] text-[9px] font-black uppercase tracking-widest text-slate-500 bg-white hover:bg-slate-50 transition-colors">
                            <Printer size={11} /> Imprimir Relatório
                        </button>
                    </div>

                    {/* Right: Conferência Form */}
                    <div className="xl:col-span-2 bg-white border border-[#C8D1D9]">
                        <div className="px-5 py-3 border-b border-[#C8D1D9] bg-[#003366] flex items-center gap-2">
                            <Calculator size={14} className="text-white" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Conferência Física de Caixa</span>
                        </div>

                        <div className="p-6 space-y-5">
                            <div>
                                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    Montante em Gaveta — Valor Declarado (AOA)
                                </label>
                                <div className="relative">
                                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={declaredTotal}
                                        onChange={e => setDeclaredTotal(e.target.value)}
                                        className="w-full border border-[#C8D1D9] bg-[#f7f9fb] h-14 pl-10 pr-4 text-right text-2xl font-black font-mono text-slate-800 focus:outline-none focus:border-[#003366] transition-colors"
                                    />
                                </div>
                                {declaredTotal && (
                                    <div className={`mt-2 flex items-center justify-between text-[9px] font-black uppercase tracking-widest px-1 ${isNegative ? 'text-red-600' : 'text-emerald-700'}`}>
                                        <span>Diferença vs Sistema:</span>
                                        <span className="font-mono">{isNegative ? '−' : '+'}{fmtAOA(Math.abs(difference))}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200">
                                <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest mb-1">Protocolo de Fecho Obrigatório</p>
                                    <p className="text-[9px] text-amber-600 leading-relaxed">
                                        Certifique-se que todas as <strong>despesas e vouchers</strong> do turno foram digitalizados. O encerramento gerará um registo AGT irreversível.
                                    </p>
                                </div>
                            </div>

                            {/* Comparison row */}
                            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border border-[#C8D1D9]">
                                <div className="p-4 text-center">
                                    <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Sistema Indica</span>
                                    <span className="font-mono text-sm font-black text-slash-800">{fmtAOA(sessionData.currentTotal || 0)}</span>
                                </div>
                                <div className="p-4 text-center">
                                    <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Declarado</span>
                                    <span className="font-mono text-sm font-black text-slate-800">{declaredTotal ? fmtAOA(declared) : '—'}</span>
                                </div>
                                <div className="p-4 text-center">
                                    <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Diferença</span>
                                    <span className={`font-mono text-sm font-black ${isNegative ? 'text-red-600' : 'text-emerald-700'}`}>
                                        {declaredTotal ? fmtAOA(difference) : '—'}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleCloseSession}
                                disabled={closing || !declaredTotal}
                                className="w-full flex items-center justify-center gap-2 py-3.5 text-[10px] font-black uppercase tracking-widest bg-[#003366] text-white hover:bg-[#00264d] transition-colors disabled:opacity-50"
                            >
                                {closing ? (
                                    <><Loader2 size={14} className="animate-spin" /> A encerrar...</>
                                ) : (
                                    <><CheckCircle2 size={14} /> Confirmar e Encerrar Turno <ArrowRight size={12} className="opacity-50" /></>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
