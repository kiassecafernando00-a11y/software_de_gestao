'use client';

import { usePathname, useRouter } from 'next/navigation';

const tabs = [
    { name: 'Sistema', path: '/admin' },
    { name: 'Vendas', path: '/vendas' },
    { name: 'Clientes', path: '/clientes' },
    { name: 'Compras', path: '/compras' },
    { name: 'Financeiro', path: '/tesouraria' },
    { name: 'POS', path: '/pos' },
    { name: 'Estoque', path: '/estoque' },
    { name: 'RH', path: '/rh' },
    { name: 'Contabilidade', path: '/contabilidade' },
    { name: 'Relatórios', path: '/relatorios' },
];

function isActive(tab: { path: string }, pathname: string): boolean {
    if (tab.path === '/admin') return pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/filiais') || pathname.startsWith('/configuracoes');
    return pathname === tab.path || pathname.startsWith(tab.path + '/');
}

export function ModuleTabs() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div
            className="flex items-center gap-1.5 overflow-x-auto select-none"
            style={{
                marginBottom: '12px',
                paddingBottom: '2px',
                scrollbarWidth: 'none',
            } as React.CSSProperties}
        >
            {tabs.map((tab) => {
                const active = isActive(tab, pathname);
                return (
                    <button
                        key={tab.path}
                        onClick={() => router.push(tab.path)}
                        className="text-[12px] font-semibold whitespace-nowrap transition-all px-3.5 py-1.5 rounded-full"
                        style={{
                            background: active
                                ? '#2563eb'
                                : 'rgba(255,255,255,0.55)',
                            color: active ? '#ffffff' : '#475569',
                            border: active
                                ? 'none'
                                : '1px solid rgba(255,255,255,0.6)',
                            boxShadow: active
                                ? '0 4px 12px rgba(37, 99, 235, 0.35)'
                                : '0 1px 3px rgba(0,0,0,0.05)',
                            backdropFilter: 'blur(8px)',
                        }}
                    >
                        {tab.name}
                    </button>
                );
            })}
        </div>
    );
}
