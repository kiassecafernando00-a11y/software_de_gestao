'use client';

import { Minus, Square, X, Bell, Search, MoreVertical } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

const moduleTabs = [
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

function isTabActive(tab: { path: string }, pathname: string): boolean {
    if (tab.path === '/admin') return pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/filiais') || pathname.startsWith('/configuracoes');
    return pathname === tab.path || pathname.startsWith(tab.path + '/');
}

export function TopBar() {
    const pathname = usePathname();
    const router = useRouter();

    const ctrl = (fn: string) => {
        if (typeof window !== 'undefined' && (window as any).api)
            (window as any).api.send('window-control', fn);
    };

    return (
        <div
            className="shrink-0 flex flex-col"
            style={{ borderBottom: '1px solid #f1f5f9' }}
        >
            {/* Linha Superior: Ações + Controles de janela (lado direito) */}
            <div
                className="flex items-center justify-end gap-2 px-6 pt-4 pb-2 select-none"
                style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
            >
                <div
                    className="flex items-center gap-2"
                    style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                >
                    <button className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                        <Search size={16} />
                    </button>
                    <button className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all relative">
                        <Bell size={16} />
                        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white"></span>
                    </button>
                    <div className="flex items-center gap-2 pl-1 pr-3 h-8 rounded-full bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition-all">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }}>
                            A
                        </div>
                        <span className="text-[12px] font-semibold text-slate-700">Admin</span>
                    </div>
                    <button className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                        <MoreVertical size={16} />
                    </button>
                    <div className="w-px h-4 bg-slate-200 mx-1" />
                    <button onClick={() => ctrl('minimize')} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 transition-colors text-slate-400">
                        <Minus size={13} />
                    </button>
                    <button onClick={() => ctrl('maximize')} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 transition-colors text-slate-400">
                        <Square size={11} />
                    </button>
                    <button onClick={() => ctrl('close')} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-50 hover:text-red-500 transition-all text-slate-400">
                        <X size={15} />
                    </button>
                </div>
            </div>

            {/* Tabs de módulos — pill compactas */}
            <div className="flex items-center gap-1.5 px-6 pb-3 overflow-x-auto select-none" style={{ scrollbarWidth: 'none' } as React.CSSProperties}>
                {moduleTabs.map((tab) => {
                    const active = isTabActive(tab, pathname);
                    return (
                        <button
                            key={tab.path}
                            onClick={() => router.push(tab.path)}
                            className="text-[12px] whitespace-nowrap transition-all px-3 py-1 rounded-full"
                            style={{
                                background: active ? '#eff6ff' : 'transparent',
                                color: active ? '#2563eb' : '#94a3b8',
                                fontWeight: active ? 700 : 500,
                            }}
                        >
                            {tab.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
