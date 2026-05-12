'use client';

import { useRouter } from 'next/navigation';
import {
    Wallet,
    CreditCard,
    ArrowRightLeft,
    DollarSign,
    FileText,
    Lock,
    Landmark,
    LayoutGrid,
    ShieldCheck
} from 'lucide-react';
import { ContextHeader, ModuleCard } from '@/components/ui/ERPPageWrapper';

export default function FinanceiroHubPage() {
    const router = useRouter();

    const modules = [
        { icon: Wallet, title: 'Painel Central', subtitle: 'Visão Geral & Transações', badge: 'LIVE', href: '/financeiro/operacoes', color: '#003366' },
        { icon: CreditCard, title: 'Contas Bancárias', subtitle: 'Gestão de Contas & Saldos', badge: 'BANCO', href: '/tesouraria/contas', color: '#1d4ed8' },
        { icon: ArrowRightLeft, title: 'Movimentos Diários', subtitle: 'Fluxo & Reconciliação', badge: 'FLUXO', href: '/tesouraria/movimentos', color: '#0369a1' },
        { icon: DollarSign, title: 'Empréstimos', subtitle: 'Gestão de Crédito e Prazos', badge: 'CRÉDITO', href: '/financeiro/emprestimos', color: '#065f46' },
        { icon: FileText, title: 'Solicitações', subtitle: 'Pedidos de Fundos e Caixa', badge: 'PEDIDO', href: '/financeiro/solicitacoes', color: '#92400e' },
        { icon: Lock, title: 'Fecho de Caixa', subtitle: 'Auditoria de Fecho Diário', badge: 'FECHO', href: '/caixa/relatorio', color: '#7c3aed' },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5] animate-fade-in">
            <ContextHeader
                icon={Landmark}
                title="Tesouraria & Finanças"
                subtitle="Monitorização de fluxos de caixa, activos bancários e liquidez operacional"
                breadcrumb={['Sistema', 'Financeiro']}
                rightContent={
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200">
                        <ShieldCheck size={12} className="text-emerald-600" />
                        <span className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">100% Seguro</span>
                    </div>
                }
            />

            <div className="flex-1 p-4 overflow-auto">
                <div className="mb-4 pb-3 border-b border-[#C8D1D9]">
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <LayoutGrid size={11} className="text-[#003366]" />
                        Áreas Financeiras — Selecione um módulo
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                    {modules.map((mod) => (
                        <ModuleCard
                            key={mod.href}
                            icon={mod.icon}
                            title={mod.title}
                            subtitle={mod.subtitle}
                            badge={mod.badge}
                            color={mod.color}
                            onClick={() => router.push(mod.href)}
                        />
                    ))}
                </div>

                <div className="mt-4 grid grid-cols-3 divide-x divide-[#C8D1D9] border border-[#C8D1D9] bg-white">
                    <div className="p-3 text-center">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Liquidez Imediata</p>
                        <p className="text-[10px] font-black text-emerald-600 uppercase mt-1">Ativa</p>
                    </div>
                    <div className="p-3 text-center">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Sincronização ERP</p>
                        <p className="text-[10px] font-black text-[#003366] uppercase mt-1">Tempo Real</p>
                    </div>
                    <div className="p-3 text-center">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Módulos Ativos</p>
                        <p className="text-[10px] font-black text-slate-800 uppercase mt-1">{modules.length} de {modules.length}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
