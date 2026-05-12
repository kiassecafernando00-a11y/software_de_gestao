'use client';

import React from 'react';
import {
    Plus, Edit3, XSquare, Printer, CloudDownload, Filter,
    RefreshCw, Search, FileDown, CheckSquare, BarChart3
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

const Btn = ({
    icon: Icon, label, variant = 'default', onClick
}: {
    icon: any; label: string; variant?: 'default' | 'success' | 'danger'; onClick?: () => void;
}) => {
    const colors: Record<string, string> = {
        default: '#e5e7eb',
        success: '#dcfce7',
        danger: '#fee2e2',
    };
    const textColors: Record<string, string> = {
        default: '#111827',
        success: '#15803d',
        danger: '#b91c1c',
    };
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                background: colors[variant],
                color: textColors[variant],
                fontSize: '12px',
                fontWeight: 600,
                fontFamily: 'Segoe UI, sans-serif',
                transition: 'background 0.15s',
                whiteSpace: 'nowrap'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#d1d5db'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = colors[variant]; }}
        >
            <Icon size={14} />
            {label}
        </button>
    );
};

export function Ribbon() {
    const router = useRouter();

    return (
        <div
            style={{
                background: 'white',
                padding: '8px 12px',
                display: 'flex',
                gap: '8px',
                borderBottom: '1px solid #ddd',
                alignItems: 'center',
                flexWrap: 'wrap',
                flexShrink: 0,
            }}
        >
            <Btn icon={Plus} label="Novo" variant="success" />
            <Btn icon={Edit3} label="Editar" />
            <Btn icon={XSquare} label="Cancelar" variant="danger" />
            <Btn icon={Printer} label="Imprimir" />
            <Btn icon={CloudDownload} label="Importar PDF" />

            {/* Separator */}
            <div style={{ width: '1px', height: '24px', background: '#e5e7eb', margin: '0 4px' }} />

            <Btn icon={Filter} label="Filtrar" />
            <Btn icon={CheckSquare} label="Liquidar" />
            <Btn icon={FileDown} label="Exportar" />
            <Btn icon={Search} label="Pesquisar" />
            <Btn icon={RefreshCw} label="Atualizar" />

            {/* Separator */}
            <div style={{ width: '1px', height: '24px', background: '#e5e7eb', margin: '0 4px' }} />

            <Btn icon={BarChart3} label="Relatórios" onClick={() => router.push('/relatorios')} />
        </div>
    );
}
