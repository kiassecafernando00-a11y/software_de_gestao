'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    ShieldCheck,
    Download,
    Calculator,
    AlertCircle,
    FileText,
    History,
    Activity,
    CheckCircle2,
    Clock,
    Gavel,
    Zap,
    Scale,
    FileSearch,
    RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    SectionHeader
} from '@/components/ui/ERPPageWrapper';

export default function IMTZPage() {
    const router = useRouter();
    const [period, setPeriod] = useState('2026-02');

    const mockStats = [
        { label: 'Imposto de Selo', value: 12500.50, trend: '+12%', color: '#3b82f6', icon: FileText },
        { label: 'Retenção na Fonte', value: 450000.00, trend: '-5%', color: '#f59e0b', icon: Gavel },
        { label: 'Taxas Municipais', value: 8750.00, trend: 'Estável', color: '#10b981', icon: Activity },
        { label: 'Total Passivo Fiscal', value: 471250.50, trend: '+4%', color: '#ef4444', icon: Scale }
    ];

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                title="Fiscalidade & IMTZ"
                subtitle="Motor de Conformidade Tributária e Taxas AGT"
                icon={ShieldCheck}
                onBack={() => router.push('/contabilidade')}
            >
                <div className="flex gap-2">
                    <div className="flex flex-col bg-slate-50 border border-slate-200 px-4 py-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Período de Apuração</span>
                        <input
                            type="month"
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                            className="bg-transparent border-none text-[13px] font-black text-[#003366] outline-none cursor-pointer h-6"
                        />
                    </div>
                    <ActionButton
                        icon={Calculator}
                        label="Sincronizar Cálculos"
                        variant="primary"
                        onClick={() => toast.success('Cálculos sincronizados!')}
                    />
                </div>
            </ContextHeader>

            <div className="bg-blue-50/50 border border-blue-100 p-6 flex items-center gap-6 mb-8 shadow-sm">
                <div className="w-12 h-12 bg-white border border-blue-200 flex items-center justify-center text-blue-600">
                    <AlertCircle size={24} />
                </div>
                <div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-blue-700">Auditoria Fiscal em Tempo Real</span>
                    <p className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-tight">
                        Os cálculos baseiam-se na legislação vigente. Recomendamos a validação dos centros de custo para taxas municipais variáveis.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {mockStats.map((stat, i) => (
                    <KPIItem
                        key={i}
                        label={stat.label}
                        value={formatCurrency(stat.value)}
                        trend={stat.trend}
                        icon={stat.icon}
                        variant={stat.color === '#ef4444' ? 'danger' : 'secondary'}
                    />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-slate-200 p-10 min-h-[500px] flex flex-col shadow-sm">
                    <SectionHeader
                        title="Matriz de Tributação"
                        subtitle="Vigilância constante de obrigações correntes"
                    />

                    <div className="flex-1 flex flex-col items-center justify-center gap-6 grayscale opacity-40">
                        <div className="relative">
                            <div className="w-32 h-32 bg-slate-50 rounded-full border border-slate-100 flex items-center justify-center shadow-inner">
                                <FileSearch size={64} className="text-slate-300" strokeWidth={0.5} />
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-3 rounded-full border-4 border-white shadow-lg">
                                <CheckCircle2 size={24} className="text-white" />
                            </div>
                        </div>
                        <div className="text-center max-w-sm">
                            <p className="text-base font-black uppercase tracking-tighter text-[#003366]">Integridade Total</p>
                            <p className="text-[11px] font-bold text-slate-400 mt-3 uppercase tracking-widest leading-relaxed">
                                Todas as obrigações fiscais para {period} foram categorizadas e encontram-se em conformidade com o sistema logístico.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white border border-slate-200 p-8 shadow-sm">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
                            Terminal AGT Automático
                        </h4>
                        <div className="space-y-3">
                            {[
                                { label: 'Gerar Guia de Liquidação', icon: FileText, color: '#3b82f6', desc: 'Protocolo de arrecadação directa' },
                                { label: 'Submeter Declaração IVA', icon: CheckCircle2, color: '#10b981', desc: 'Sincronização com o portal tributário' },
                                { label: 'Matriz Modelo 1 e 2', icon: Download, color: '#f59e0b', desc: 'Exportação em lote para auditores' }
                            ].map((btn, i) => (
                                <button
                                    key={i}
                                    onClick={() => toast.success(`${btn.label} gerado com sucesso!`)}
                                    className="w-full group bg-slate-50 hover:bg-white border border-slate-100 hover:border-slate-200 p-5 transition-all duration-300 text-left flex items-start gap-4 shadow-sm"
                                >
                                    <div className="bg-white border border-slate-200 p-2 text-slate-400 group-hover:text-[#003366] transition-colors">
                                        <btn.icon size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-[11px] font-black uppercase tracking-widest text-[#003366] leading-none mb-1">{btn.label}</div>
                                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{btn.desc}</div>
                                    </div>
                                    <Zap size={14} className="text-slate-200 group-hover:text-amber-400 opacity-20 group-hover:opacity-100 transition-all self-center" />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#003366] p-8 shadow-xl border-l-[6px] border-amber-500 flex items-center gap-6">
                        <div className="w-14 h-14 bg-white/10 flex items-center justify-center text-white rounded-full border border-white/20">
                            <Clock size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Countdown AGT</p>
                            <p className="text-xl font-black text-white tracking-tighter">IVA Mensal em 14 dias</p>
                        </div>
                    </div>
                </div>
            </div>
        </ERPPageWrapper>
    );
}
