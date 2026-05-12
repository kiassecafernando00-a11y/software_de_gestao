'use client';

import { useRouter, usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function BackButton() {
    const router = useRouter();
    const pathname = usePathname();

    // Não mostrar no dashboard principal para evitar redundância
    if (pathname === '/' || pathname === '/dashboard') return null;

    return (
        <Button
            variant="ghost"
            onClick={() => router.back()}
            title="Voltar"
            style={{
                width: '36px',
                height: '36px',
                padding: 0,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.03)',
                color: '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer',
                flexShrink: 0
            }}
            className="hover:bg-indigo-500/20 hover:text-indigo-400 hover:border-indigo-500/30 hover:scale-110 active:scale-95 group"
        >
            <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
        </Button>
    );
}
