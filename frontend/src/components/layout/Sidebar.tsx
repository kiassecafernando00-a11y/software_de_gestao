'use client';

import React, { useState, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    ChevronRight, ChevronDown, Search,
    LayoutDashboard, Users, Package, Wallet,
    Library, Settings, Briefcase, TrendingUp
} from 'lucide-react';

interface SubItem { name: string; href: string; }
interface MenuItem { name: string; icon?: any; iconColor?: string; items?: SubItem[]; }

const menuData: MenuItem[] = [
    {
        name: 'Dashboard',
        icon: LayoutDashboard,
        iconColor: '#60a5fa',
        items: [
            { name: 'Consola Principal', href: '/dashboard' },
            { name: 'Ponto de Venda', href: '/pos' },
            { name: 'Relatórios', href: '/relatorios' },
        ]
    },
    {
        name: 'Clientes',
        icon: Users,
        iconColor: '#93c5fd',
        items: [
            { name: 'Caderno de Clientes', href: '/clientes' },
            { name: 'Documentos', href: '/vendas' },
            { name: 'Histórico', href: '/vendas/historico' },
            { name: 'Orçamentos', href: '/cotacoes' },
            { name: 'Contas a Receber', href: '/tesouraria/pagamentos/cobrancas' },
        ]
    },
    {
        name: 'Vendas',
        icon: TrendingUp,
        iconColor: '#86efac',
        items: [
            { name: 'Documentos de Venda', href: '/vendas' },
            { name: 'POS', href: '/pos' },
            { name: 'Orçamentos', href: '/cotacoes' },
        ]
    },
    {
        name: 'Financeiro',
        icon: Wallet,
        iconColor: '#6ee7b7',
        items: [
            { name: 'Painel de Tesouraria', href: '/tesouraria' },
            { name: 'Contas e Caixas', href: '/tesouraria/contas' },
            { name: 'Movimentos', href: '/tesouraria/movimentos' },
            { name: 'Contas Correntes', href: '/tesouraria/contas-correntes' },
            { name: 'Pagamentos', href: '/tesouraria/pagamentos/fornecedores' },
            { name: 'Cobranças', href: '/tesouraria/pagamentos/cobrancas' },
            { name: 'AGT', href: '/tesouraria/agt' },
            { name: 'Despesas', href: '/despesas' },
        ]
    },
    {
        name: 'Estoque',
        icon: Package,
        iconColor: '#fcd34d',
        items: [
            { name: 'Artigos', href: '/estoque' },
            { name: 'Movimentos', href: '/estoque/movimentos' },
            { name: 'Armazéns', href: '/armazens' },
            { name: 'Fornecedores', href: '/fornecedores' },
            { name: 'Compras', href: '/compras' },
        ]
    },
    {
        name: 'Contabilidade',
        icon: Library,
        iconColor: '#c4b5fd',
        items: [
            { name: 'Consola', href: '/contabilidade' },
            { name: 'Plano de Contas', href: '/contabilidade/plano-contas' },
            { name: 'Documentos', href: '/contabilidade/documentos' },
            { name: 'Balancete', href: '/contabilidade/balancete-geral' },
            { name: 'Relatórios Fiscais', href: '/contabilidade/relatorios' },
        ]
    },
    {
        name: 'Recursos Humanos',
        icon: Briefcase,
        iconColor: '#fdba74',
        items: [
            { name: 'Consola de RH', href: '/rh' },
            { name: 'Funcionários', href: '/rh/funcionarios' },
            { name: 'Salários', href: '/rh/salarios' },
            { name: 'Ponto e Férias', href: '/rh/ponto' },
        ]
    },
    {
        name: 'Administração',
        icon: Settings,
        iconColor: '#f87171',
        items: [
            { name: 'Administrador', href: '/admin' },
            { name: 'Filiais', href: '/filiais' },
            { name: 'Configurações', href: '/configuracoes' },
        ]
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [openGroups, setOpenGroups] = useState<string[]>(['Dashboard', 'Clientes', 'Vendas', 'Financeiro']);
    const [search, setSearch] = useState('');

    const toggle = (name: string) => setOpenGroups(p => p.includes(name) ? p.filter(n => n !== name) : [...p, name]);

    const filtered = useMemo(() => {
        if (!search.trim()) return menuData;
        const q = search.toLowerCase();
        return menuData
            .map(g => ({ ...g, items: g.items?.filter(i => i.name.toLowerCase().includes(q)) }))
            .filter(g => (g.items?.length ?? 0) > 0);
    }, [search]);

    const expanded = search.trim() ? filtered.map(g => g.name) : openGroups;

    return (
        <aside className="flex flex-col h-full w-full overflow-hidden select-none">
            {/* ── Logo / Branding ── */}
            <div className="px-4 pt-5 pb-3 shrink-0">
                <div className="flex items-center gap-2.5 mb-3.5">
                    <div
                        className="w-9 h-9 flex items-center justify-center text-white text-[13px] font-black"
                        style={{
                            background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                            borderRadius: '10px',
                            boxShadow: '0 4px 12px rgba(59,130,246,0.35)',
                            flexShrink: 0,
                        }}
                    >
                        W
                    </div>
                    <div>
                        <div className="text-[13px] font-bold text-white leading-none tracking-tight">WISEBAT</div>
                        <div className="text-[9px] text-blue-400 font-bold uppercase tracking-widest mt-0.5 leading-none">Enterprise</div>
                    </div>
                </div>

                {/* Pesquisa */}
                <div
                    className="flex items-center gap-1.5 h-8 px-2.5"
                    style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '8px',
                    }}
                >
                    <Search size={11} className="text-slate-600 shrink-0" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Pesquisar..."
                        className="bg-transparent border-none text-[11px] font-medium flex-1 outline-none text-slate-400 placeholder:text-slate-600"
                    />
                    {search && <button onClick={() => setSearch('')} className="text-slate-600 hover:text-white text-[9px]">✕</button>}
                </div>
            </div>

            {/* ── Navegação ── */}
            <nav className="flex-1 overflow-y-auto px-2 pb-3" style={{ scrollbarWidth: 'none' }}>
                {filtered.map((item) => {
                    const isOpen = expanded.includes(item.name);
                    const isGroupActive = item.items?.some(i => pathname === i.href || pathname.startsWith(i.href + '/'));

                    return (
                        <div key={item.name} className="mb-0.5">
                            {/* Grupo */}
                            <button
                                onClick={() => toggle(item.name)}
                                className="w-full flex items-center gap-2 px-2.5 py-2 text-[11px] font-semibold transition-all group rounded-lg"
                                style={{ color: isGroupActive ? '#e2e8f0' : '#4b6070' }}
                            >
                                <span className={`flex items-center justify-center w-5 h-5 rounded-md transition-colors ${isGroupActive ? 'bg-slate-700/60' : 'group-hover:bg-slate-700/40'}`}>
                                    {item.icon && <item.icon size={11} style={{ color: isGroupActive ? (item.iconColor ?? '#93c5fd') : '#334155' }} strokeWidth={2.5} />}
                                </span>
                                <span className="truncate flex-1 text-left">{item.name}</span>
                                {isOpen
                                    ? <ChevronDown size={9} className="text-slate-600 shrink-0" />
                                    : <ChevronRight size={9} className="text-slate-700 shrink-0 group-hover:text-slate-500" />
                                }
                            </button>

                            {/* Sub-itens */}
                            <div className={`overflow-hidden transition-all duration-200 ${isOpen ? 'max-h-[360px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="ml-4 border-l border-slate-800 pl-2 py-0.5 flex flex-col gap-0.5">
                                    {item.items?.map((sub) => {
                                        const active = pathname === sub.href || pathname.startsWith(sub.href + '/');
                                        return (
                                            <button
                                                key={sub.href}
                                                onClick={() => router.push(sub.href)}
                                                className="w-full text-left px-2.5 py-1.5 text-[11px] truncate transition-all"
                                                style={{
                                                    background: active ? '#2563eb' : 'transparent',
                                                    color: active ? '#ffffff' : '#3d5568',
                                                    borderRadius: '6px',
                                                    fontWeight: active ? 600 : 400,
                                                }}
                                                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.color = '#94a3b8'; }}
                                                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.color = '#3d5568'; }}
                                            >
                                                {sub.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </nav>

            {/* ── Rodapé / Perfil ── */}
            <div
                className="m-2 p-2.5 shrink-0 flex items-center gap-2"
                style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '10px',
                }}
            >
                <div className="relative shrink-0">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: '#2563eb' }}>
                        A
                    </div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 border border-[#151d2d] rounded-full" />
                </div>
                <div className="flex flex-col leading-tight flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-300 truncate">Administrador</span>
                    <span className="text-[9px] text-slate-500 truncate">master@wisebat.com</span>
                </div>
                <button className="p-1 rounded-md hover:bg-white/10 text-slate-500 hover:text-slate-300 transition-colors">
                    <Settings size={11} />
                </button>
            </div>
        </aside>
    );
}
