'use client';

import React, { useState } from 'react';
import {
    Landmark, Search, Plus, History, FileBarChart, ShieldCheck,
    Activity, Wallet, Zap, Receipt, ClipboardList, LayoutGrid, Monitor
} from 'lucide-react';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    ERPTable,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function TreasuryDesktopPage() {
    const [loading, setLoading] = useState(false);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] overflow-hidden animate-fade-in">
            {/* Header Modernizado */}
            <ContextHeader
                icon={Landmark}
                title="Centro de Controle de Tesouraria"
                subtitle="Gestão de Disponibilidades | Compliance AGT [ALGORITMO SHA-256]"
                breadcrumb={['Sistema', 'Financeiro', 'Tesouraria']}
                statusText="Motor de Liquidez Ativo"
                statusOk={true}
                onRefresh={() => { }}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">CONSOLIDADO GLOBAL</p>
                            <p className="text-[18px] font-black text-[#2563eb] tracking-tighter leading-none">
                                12.450.800,50 Kz
                            </p>
                        </div>
                    </div>
                }
            />

            {/* Barra de Ações Arredondada */}
            <FilterBar totalRecords={28} onSearchChange={() => { }}>
                <div className="flex items-center gap-2">
                    <ActionButton icon={Plus} label="Novo Lançamento" variant="primary" />
                    <ActionButton icon={History} label="Extrato de Conta" variant="secondary" />
                    <ActionButton icon={FileBarChart} label="Fluxo de Caixa" variant="secondary" />
                    <ActionButton icon={ShieldCheck} label="Ficheiro SAF-T" variant="ghost" />
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col xl:flex-row gap-6">
                {/* Coluna Principal: Fluxo e KPIs */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* KPI Strip Premium */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="!p-4 bg-white border border-slate-100 flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documentos Pendentes</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800">12</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold border border-emerald-100">▲ 2.4%</span>
                            </div>
                        </Card>
                        <Card className="!p-4 bg-white border border-slate-100 flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transações Hoje</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-[#2563eb]">45</span>
                                <Activity size={16} className="text-slate-200" />
                            </div>
                        </Card>
                        <Card className="!p-4 bg-white border border-slate-100 flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fundo de Maneio</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800 tracking-tight">ESTÁVEL</span>
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            </div>
                        </Card>
                        <Card className="!p-4 bg-white border border-slate-100 flex flex-col justify-between h-24">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Margem Operacional</span>
                            <div className="flex items-end justify-between">
                                <span className="text-2xl font-black text-slate-800">15.5%</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-bold border border-red-100">▼ 0.8%</span>
                            </div>
                        </Card>
                    </div>

                    {/* Tabela de Fluxo de Caixa */}
                    <Card className="!p-0 overflow-hidden border-none shadow-xl">
                        <div className="px-6 py-4 bg-white border-b border-slate-50 flex justify-between items-center">
                            <h3 className="text-[12px] font-black text-slate-800 uppercase flex items-center gap-2 tracking-widest">
                                <Activity size={16} className="text-[#2563eb]" /> Fluxo de Caixa Recente (Auditoria Ativa)
                            </h3>
                            <button className="text-[10px] font-bold text-[#2563eb] uppercase hover:underline">Ver Todos</button>
                        </div>
                        <ERPTable
                            headers={['Entidade / Descritivo', 'Data Operação', 'Estado', 'Valor Movimento']}
                            loading={loading}
                        >
                            {[1, 2, 3, 4, 5, 6].map((row, i) => (
                                <tr key={i} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                                    <td className="py-4 px-6">
                                        <div className="flex flex-col">
                                            <span className="text-[13px] font-bold text-slate-800 uppercase tracking-tight">Liquidação Fatura F2026/010{i}</span>
                                            <span className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">REF: CLIENTE_GERAL_LUANDA</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center text-[12px] font-medium text-slate-500">
                                        04/03/2026
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <StatusBadge
                                            label={i % 2 === 0 ? 'LIQUIDADO' : 'PENDENTE'}
                                            status={i % 2 === 0 ? 'success' : 'warning'}
                                        />
                                    </td>
                                    <td className="py-4 px-6 text-right font-black tracking-tight text-[13px] text-[#2563eb]">
                                        {formatCurrency(125000 + (i * 1200))}
                                    </td>
                                </tr>
                            ))}
                        </ERPTable>
                    </Card>
                </div>

                {/* Coluna Dereita: Inteligência & Caixas */}
                <div className="w-full xl:w-[350px] shrink-0 flex flex-col gap-6">
                    {/* Disponibilidade por Caixa */}
                    <Card className="bg-white border-none shadow-lg">
                        <h4 className="text-[12px] font-black text-slate-800 uppercase flex items-center gap-2 tracking-widest mb-6">
                            <Wallet size={16} className="text-[#2563eb]" /> Disponibilidade
                        </h4>
                        <div className="space-y-6">
                            {[
                                { title: 'CAIXA CENTRAL (SEDE)', sub: 'TERMINAL_001', val: '2.450.000,00 KZ', status: 'ESTÁVEL', color: 'bg-emerald-500' },
                                { title: 'ATM / POS TERMINAL 1', sub: 'TERMINAL_002', val: '780.000,00 KZ', status: 'ESTÁVEL', color: 'bg-emerald-500' },
                                { title: 'FUNDO DE RESERVA', sub: 'TERMINAL_003', val: '45.000,00 KZ', status: 'SALDO BAIXO', color: 'bg-amber-500' }
                            ].map((box, i) => (
                                <div key={i} className="flex justify-between items-start group cursor-default">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-1.5 h-10 rounded-full ${box.color}`} />
                                        <div className="flex flex-col">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{box.title}</p>
                                            <p className="text-[12px] font-black text-slate-800 uppercase">{box.sub}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col justify-between items-end h-10">
                                        <p className="text-[14px] font-black text-slate-900 tracking-tighter">{box.val}</p>
                                        <p className={`text-[9px] font-bold uppercase tracking-widest ${box.color.replace('bg-', 'text-')}`}>{box.status}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Integridade Financeira Premium Style */}
                    <Card className="bg-gradient-to-br from-[#1e2937] to-[#111827] text-white border-none shadow-2xl relative overflow-hidden group">
                        <div className="relative z-10 flex flex-col gap-6">
                            <h4 className="text-[12px] font-black text-blue-100 uppercase tracking-widest flex items-center gap-2">
                                <Zap size={16} className="text-amber-400" /> Auditoria Digital
                            </h4>

                            <div className="space-y-4">
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4">
                                    <ShieldCheck size={20} className="text-emerald-400" />
                                    <div className="flex flex-col">
                                        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">Certificação AGT</p>
                                        <p className="text-[10px] text-white/50 font-medium tracking-tight">SHA-256 Validado</p>
                                    </div>
                                </div>

                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4">
                                    <LayoutGrid size={20} className="text-blue-400" />
                                    <div className="flex flex-col">
                                        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400">Sincronia SAP/ERP</p>
                                        <p className="text-[10px] text-white/50 font-medium tracking-tight">Em Conformidade Total</p>
                                    </div>
                                </div>
                            </div>

                            <Button variant="ghost" className="w-full !text-white !bg-white/10 hover:!bg-white/20 border-none !text-[11px] font-bold !h-10 mt-2">
                                EMITIR RELATÓRIO TÉCNICO
                            </Button>
                        </div>
                        <LayoutGrid size={200} className="absolute -bottom-20 -right-20 text-white/5 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
                    </Card>
                </div>
            </div>

            {/* Rodapé Dinâmico */}
            <footer className="h-10 bg-white border-t border-slate-100 flex items-center px-6 gap-8 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Motor Financeiro: ONLINE</span>
                </div>

                <div className="flex items-center gap-6 h-full border-l border-slate-100 pl-8">
                    <button className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-[#2563eb] transition-colors uppercase">
                        <Receipt size={14} /> Notas de Crédito
                    </button>
                    <button className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-[#2563eb] transition-colors uppercase">
                        <ClipboardList size={14} /> Regularizações
                    </button>
                </div>

                <div className="ml-auto">
                    <span className="text-[10px] font-black text-slate-300 uppercase italic tracking-widest">WiseBat Treasury v3.0 SP1</span>
                </div>
            </footer>
        </div>
    );
}

