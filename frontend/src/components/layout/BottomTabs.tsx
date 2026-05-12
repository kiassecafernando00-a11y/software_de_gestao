'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Star, Users, Truck, ShoppingCart, Briefcase, Wallet, Library, LayoutDashboard, Package, BarChart3 } from 'lucide-react';

interface CtxTab { name: string; icon: any; href: string; }

function getContexts(pathname: string): CtxTab[] {
    if (pathname.startsWith('/tesouraria')) return [
        { name: 'Painel', icon: Wallet, href: '/tesouraria' },
        { name: 'Contas', icon: LayoutDashboard, href: '/tesouraria/contas' },
        { name: 'Movimentos', icon: LayoutDashboard, href: '/tesouraria/movimentos' },
        { name: 'C.Correntes', icon: LayoutDashboard, href: '/tesouraria/contas-correntes' },
        { name: 'Pagamentos', icon: LayoutDashboard, href: '/tesouraria/pagamentos/fornecedores' },
        { name: 'Cobranças', icon: LayoutDashboard, href: '/tesouraria/pagamentos/cobrancas' },
        { name: 'AGT', icon: LayoutDashboard, href: '/tesouraria/agt' },
    ];
    if (pathname.startsWith('/rh')) return [
        { name: 'Painel RH', icon: Briefcase, href: '/rh' },
        { name: 'Funcionários', icon: Users, href: '/rh/funcionarios' },
        { name: 'Salários', icon: Wallet, href: '/rh/salarios' },
        { name: 'Ponto', icon: LayoutDashboard, href: '/rh/ponto' },
        { name: 'Férias', icon: LayoutDashboard, href: '/rh/ferias' },
        { name: 'Turnos', icon: LayoutDashboard, href: '/rh/turnos' },
    ];
    if (pathname.startsWith('/vendas') || pathname.startsWith('/clientes')) return [
        { name: 'Favoritos', icon: Star, href: '/dashboard' },
        { name: 'Valores', icon: LayoutDashboard, href: '/configuracoes' },
        { name: 'Clientes/Vendas', icon: Users, href: '/clientes' },
        { name: 'Documentos', icon: LayoutDashboard, href: '/vendas' },
        { name: 'Histórico', icon: LayoutDashboard, href: '/vendas/historico' },
        { name: 'Fornecedores/Compras', icon: Truck, href: '/compras' },
    ];
    if (pathname.startsWith('/contabilidade')) return [
        { name: 'Consola', icon: Library, href: '/contabilidade' },
        { name: 'Documentos', icon: LayoutDashboard, href: '/contabilidade/documentos' },
        { name: 'Razão', icon: BarChart3, href: '/contabilidade/razao' },
        { name: 'Balancete', icon: BarChart3, href: '/contabilidade/balancete-geral' },
    ];
    if (pathname.startsWith('/estoque')) return [
        { name: 'Artigos', icon: Package, href: '/estoque' },
        { name: 'Movimentos', icon: LayoutDashboard, href: '/estoque/movimentos' },
        { name: 'Armazéns', icon: LayoutDashboard, href: '/armazens' },
        { name: 'Fornecedores', icon: Truck, href: '/fornecedores' },
    ];
    return [
        { name: 'Favoritos', icon: Star, href: '/dashboard' },
        { name: 'Valores', icon: LayoutDashboard, href: '/configuracoes' },
        { name: 'Clientes/Vendas', icon: Users, href: '/clientes' },
        { name: 'Fornecedores/Compras', icon: Truck, href: '/compras' },
    ];
}

export function BottomTabs() {
    const pathname = usePathname();
    const router = useRouter();
    const tabs = getContexts(pathname);

    return (
        <div
            style={{
                height: '36px',
                background: '#f3f4f6',
                borderTop: '1px solid #ddd',
                display: 'flex',
                alignItems: 'stretch',
                overflowX: 'auto',
                flexShrink: 0,
            }}
        >
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = pathname === tab.href || (tab.href.length > 1 && pathname.startsWith(tab.href + '/'));
                return (
                    <button
                        key={tab.href + tab.name}
                        onClick={() => router.push(tab.href)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '0 14px',
                            borderRight: '1px solid #e5e7eb',
                            borderBottom: 'none',
                            borderTop: active ? '2px solid #2563eb' : '2px solid transparent',
                            borderLeft: 'none',
                            cursor: 'pointer',
                            background: active ? 'white' : 'transparent',
                            color: active ? '#1d4ed8' : '#6b7280',
                            fontSize: '11px',
                            fontWeight: active ? 700 : 500,
                            fontFamily: 'Segoe UI, sans-serif',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'white'; }}
                        onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                        <Icon size={11} color={active ? '#2563eb' : '#9ca3af'} />
                        {tab.name}
                    </button>
                );
            })}
        </div>
    );
}
