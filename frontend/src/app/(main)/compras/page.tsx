'use client';

import { useRouter } from 'next/navigation';
import { ShoppingCart, ShoppingBag, Building2, Package, LayoutGrid } from 'lucide-react';
import { ContextHeader, ModuleCard } from '@/components/ui/ERPPageWrapper';

export default function ComprasHubPage() {
    const router = useRouter();

    const modules = [
        {
            icon: ShoppingCart,
            title: 'Nova Compra',
            subtitle: 'Registo de Entrada',
            badge: 'NOVO',
            href: '/compras/nova',
            color: '#003366',
        },
        {
            icon: ShoppingBag,
            title: 'Histórico de Compras',
            subtitle: 'Gestão de Aquisições',
            badge: 'LISTA',
            href: '/compras/historico',
            color: '#1d4ed8',
        },
        {
            icon: Building2,
            title: 'Gestão de Fornecedores',
            subtitle: 'Entidades Fornecedoras',
            badge: 'CADASTRO',
            href: '/compras/fornecedores',
            color: '#0369a1',
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5] animate-fade-in">
            <ContextHeader
                icon={Package}
                title="Módulo de Compras & Despesas"
                subtitle="Gestão de Aquisições e Cadastro de Fornecedores"
                breadcrumb={['Sistema', 'Compras']}
            />

            <div className="flex-1 p-4 overflow-auto">
                <div className="mb-4 pb-3 border-b border-[#C8D1D9]">
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <LayoutGrid size={11} className="text-[#003366]" />
                        Áreas Operacionais — Selecione um módulo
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

                {/* Info strip */}
                <div className="mt-4 p-3 bg-white border border-[#C8D1D9] flex items-center justify-between">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        Módulo Compras & Despesas — {modules.length} área(s) disponível(is)
                    </span>
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                        ● Sistema Ativo
                    </span>
                </div>
            </div>
        </div>
    );
}
