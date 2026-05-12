'use client';

import { useState, useEffect } from 'react';
import { FileText, Printer, Plus, Eye } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ContextHeader, FilterBar, ActionButton } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(n) + ' AOA';

export default function CotacoesPage() {
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchQuotes(); }, []);

    async function fetchQuotes() {
        setLoading(true);
        try {
            const res = await fetch('/api/invoices?type=PROFORMA');
            if (res.ok) setQuotes(await res.json());
        } catch { toast.error('Erro ao carregar cotações'); }
        finally { setLoading(false); }
    }

    function printQuote(id: number) {
        const win = window.open(`/invoices/${id}/receipt`, '_blank');
        if (!win) toast.warning('Bloqueio de Popup detectado. Permita popups para este site.');
    }

    const filtered = quotes.filter(q => {
        const s = search.toLowerCase();
        return !s ||
            (q.client?.name || q.customerName || '').toLowerCase().includes(s) ||
            (q.invoiceNo || '').toLowerCase().includes(s);
    });

    const totalAmount = filtered.reduce((acc, q) => acc + (q.total || 0), 0);
    const pending = filtered.filter(q => !q.status || q.status === 'DRAFT').length;

    const columns = [
        {
            key: 'invoiceNo', header: 'Referência', width: '130px',
            render: (_: any, row: any) => (
                <span className="font-mono text-[10px] font-black text-[#003366]">
                    {row.invoiceNo || `PROP-${row.id}`}
                </span>
            )
        },
        {
            key: 'date', header: 'Data de Emissão', width: '130px',
            render: (v: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{new Date(v).toLocaleDateString('pt-AO')}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(v).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            )
        },
        {
            key: 'client', header: 'Cliente / Entidade',
            render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">
                        {row.client?.name || row.customerName || 'Consumidor Final'}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black">Proposta Comercial</span>
                </div>
            )
        },
        {
            key: 'total', header: 'Valor Total (AOA)', align: 'right' as const, width: '160px',
            render: (v: any) => (
                <span className="font-mono text-xs font-black text-slate-800">{fmtCurrency(v || 0)}</span>
            )
        },
        {
            key: 'status', header: 'Estado', width: '110px', align: 'center' as const,
            render: (v: any) => {
                const isDraft = !v || v === 'DRAFT';
                return (
                    <span className={`text-[8px] font-black px-2 py-0.5 border uppercase tracking-widest ${isDraft
                        ? 'border-slate-200 text-slate-500 bg-slate-50'
                        : 'border-emerald-200 text-emerald-700 bg-emerald-50'
                        }`}>
                        {isDraft ? 'Provisória' : v}
                    </span>
                );
            }
        },
        {
            key: '_actions', header: '', width: '80px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1">
                    <button
                        onClick={() => printQuote(row.id)}
                        className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-[#003366] transition-colors border border-transparent hover:border-[#C8D1D9]"
                        title="Imprimir / Exportar"
                    >
                        <Printer size={13} />
                    </button>
                </div>
            )
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={FileText}
                title="Cotações & Orçamentos"
                subtitle="Propostas Comerciais — Gestão de documentos pró-forma e orçamentos"
                breadcrumb={['Sistema', 'Comercial', 'Cotações']}
                onRefresh={fetchQuotes}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-3 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total de Propostas</span>
                    <span className="text-base font-black text-[#003366]">{quotes.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Valor Total (filtro)</span>
                    <span className="text-base font-black text-slate-800">{fmtCurrency(totalAmount)}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Propostas Provisórias</span>
                    <span className="text-base font-black text-amber-600">{pending}</span>
                </div>
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Pesquisar por cliente, referência ou número..."
                totalRecords={filtered.length}
            >
                <Link href="/pos">
                    <ActionButton icon={Plus} label="Nova Cotação" variant="primary" onClick={() => { }} />
                </Link>
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable columns={columns} data={filtered} loading={loading} />
            </div>
        </div>
    );
}
