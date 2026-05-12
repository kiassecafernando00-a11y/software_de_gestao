'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock } from 'lucide-react';

// Esta página existe apenas para redirecionar links legados que apontavam
// para /tesouraria/saidas?invoiceId=X
// para a nova página correcta: /tesouraria/cobrancas/notas
export default function TesourariaSaidasRedirect() {
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        const invoiceId = searchParams.get('invoiceId');
        if (invoiceId) {
            router.replace(`/tesouraria/cobrancas/notas?invoiceId=${invoiceId}`);
        } else {
            router.replace('/tesouraria/relatorios/saidas');
        }
    }, [router, searchParams]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#f4f7f9] text-[#003366] font-sans">
            <div className="flex flex-col items-center gap-4 bg-white p-8 rounded-sm shadow-sm border border-slate-200">
                <Clock className="w-8 h-8 text-[#003366] animate-spin" />
                <p className="text-sm font-bold uppercase tracking-widest text-slate-500">A processar encaminhamento...</p>
            </div>
        </div>
    );
}
