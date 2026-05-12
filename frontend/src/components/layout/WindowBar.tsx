'use client';

import { Minus, Square, X, Bell, Search, MoreVertical } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface PageInfo {
    title: string;
    subtitle: string;
}

function getPageInfo(pathname: string): PageInfo {
    if (pathname.startsWith('/vendas')) return { title: 'Documentos de Clientes', subtitle: 'Controlo de facturas, recibos e notas de clientes.' };
    if (pathname.startsWith('/tesouraria')) return { title: 'Painel de Tesouraria', subtitle: 'Controlo de caixa, contas e movimentos bancários.' };
    if (pathname.startsWith('/estoque')) return { title: 'Gestão de Estoque', subtitle: 'Artigos, entradas, saídas e inventário.' };
    if (pathname.startsWith('/clientes')) return { title: 'Gestão de Clientes', subtitle: 'Caderno de clientes, histórico e documentos.' };
    if (pathname.startsWith('/fornecedores')) return { title: 'Gestão de Fornecedores', subtitle: 'Parceiros, histórico de compras e contratos.' };
    if (pathname.startsWith('/compras')) return { title: 'Compras e Encomendas', subtitle: 'Gestão de compras, devoluções e encomendas.' };
    if (pathname.startsWith('/contabilidade')) return { title: 'Contabilidade Profissional', subtitle: 'PGC Angolano, conformidade AGT e relatórios fiscais.' };
    if (pathname.startsWith('/rh')) return { title: 'Recursos Humanos', subtitle: 'Gestão de pessoal, salários e assiduidade laboral.' };
    if (pathname.startsWith('/relatorios')) return { title: 'Relatórios e Análises', subtitle: 'Painéis de inteligência de negócio e exportação.' };
    if (pathname.startsWith('/pos')) return { title: 'Ponto de Venda (POS)', subtitle: 'Interface de venda directa ao balcão.' };
    if (pathname.startsWith('/admin')) return { title: 'Administração do Sistema', subtitle: 'Configurações gerais, utilizadores e filiais.' };
    if (pathname.startsWith('/dashboard')) return { title: 'Dashboard Geral', subtitle: 'Visão geral das operações do negócio em tempo real.' };
    return { title: 'WISEBAT Enterprise', subtitle: 'Sistema integrado de gestão empresarial.' };
}

export function WindowBar() {
    const pathname = usePathname();
    const { title, subtitle } = getPageInfo(pathname);

    const ctrl = (fn: string) => {
        if (typeof window !== 'undefined' && (window as any).api)
            (window as any).api.send('window-control', fn);
    };

    return (
        <div
            className="flex items-center justify-between select-none"
            style={{ marginBottom: '8px', WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
            {/* Título da página */}
            <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
                <h1 className="text-[22px] font-bold text-slate-800 leading-tight tracking-tight">
                    {title}
                </h1>
                <p className="text-[13px] text-slate-500 font-medium mt-0.5">{subtitle}</p>
            </div>

            {/* Ações + Controles de Janela */}
            <div
                className="flex items-center gap-2"
                style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
            >
                {/* Busca */}
                <button className="w-9 h-9 flex items-center justify-center rounded-full bg-white/70 text-slate-500 hover:text-blue-600 hover:bg-white transition-all shadow-sm border border-white/60">
                    <Search size={15} />
                </button>

                {/* Notificações */}
                <button className="w-9 h-9 flex items-center justify-center rounded-full bg-white/70 text-slate-500 hover:text-blue-600 hover:bg-white transition-all shadow-sm border border-white/60 relative">
                    <Bell size={15} />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 border border-white rounded-full"></span>
                </button>

                {/* Avatar do utilizador */}
                <div className="flex items-center gap-2 bg-white/70 border border-white/60 rounded-full pl-1 pr-3 h-9 shadow-sm cursor-pointer hover:bg-white group transition-all">
                    <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
                    >
                        A
                    </div>
                    <span className="text-[13px] font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
                        Admin
                    </span>
                </div>

                {/* Mais opções */}
                <button className="w-9 h-9 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-700 hover:bg-white/50 transition-all">
                    <MoreVertical size={16} />
                </button>

                {/* Separador */}
                <div className="h-5 w-px bg-white/40 mx-1" />

                {/* Controles de Janela */}
                <div className="flex items-center gap-1">
                    <button onClick={() => ctrl('minimize')} className="w-8 h-8 flex items-center justify-center hover:bg-white/40 rounded-lg transition-colors text-slate-600">
                        <Minus size={14} />
                    </button>
                    <button onClick={() => ctrl('maximize')} className="w-8 h-8 flex items-center justify-center hover:bg-white/40 rounded-lg transition-colors text-slate-600">
                        <Square size={12} />
                    </button>
                    <button onClick={() => ctrl('close')} className="w-8 h-8 flex items-center justify-center hover:bg-red-500 hover:text-white rounded-lg transition-all text-slate-600">
                        <X size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
