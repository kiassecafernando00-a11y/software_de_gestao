'use client';

import { useState, useEffect } from 'react';
import {
    History, ArrowUp, ArrowDown, RefreshCw,
    FileSpreadsheet, Download, ShoppingBag, Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import { ContextHeader, FilterBar, ActionButton, ERPTable, KPIItem, StatusBadge } from '@/components/ui/ERPPageWrapper';

export default function StockMovementsPage() {
    const [movements, setMovements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [xlsLoading, setXlsLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetch('/api/stock-movements')
            .then(res => res.json())
            .then(data => { if (Array.isArray(data)) setMovements(data); })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    async function handleSaveExcel() {
        if (!movements.length) { toast.warning('Sem movimentos para exportar.'); return; }
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `Movimentos_Estoque_${new Date().toLocaleDateString('pt-AO').replace(/\//g, '-')}`,
                sheets: [{
                    sheetName: 'Movimentos de Estoque',
                    columns: [
                        { header: 'Data/Hora', key: 'date', width: 20 },
                        { header: 'Produto', key: 'product', width: 35 },
                        { header: 'Tipo', key: 'type', width: 14 },
                        { header: 'Quantidade', key: 'quantity', width: 14 },
                        { header: 'Motivo', key: 'reason', width: 40 },
                    ],
                    rows: movements.map(m => ({
                        date: new Date(m.createdAt).toLocaleString('pt-AO'),
                        product: m.product?.name || 'Produto excluído',
                        type: m.type === 'ENTRY' ? 'Entrada' : m.type === 'EXIT' ? 'Saída' : 'Ajuste',
                        quantity: m.quantity,
                        reason: m.reason || '-',
                    }))
                }]
            });
            toast.success('Dossier Excel gerado com sucesso!');
        } catch { toast.error('Falha na exportação Excel.'); }
        finally { setXlsLoading(false); }
    }

    async function handleSavePDF() {
        setPdfLoading(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const el = document.getElementById('movimentos-table-print');
            if (!el) return;
            await html2pdf().set({
                margin: 10, filename: `Auditoria_Movimentos_Stock.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const }
            }).from(el).save();
            toast.success('Relatório PDF exportado!');
        } catch { toast.error('Erro ao processar PDF.'); }
        finally { setPdfLoading(false); }
    }

    const filtered = movements.filter(m => {
        const s = search.toLowerCase();
        return !s || m.product?.name?.toLowerCase().includes(s) || m.reason?.toLowerCase().includes(s);
    });

    const entries = movements.filter(m => m.type === 'ENTRY').length;
    const exits = movements.filter(m => m.type === 'EXIT').length;
    const adjustments = movements.filter(m => m.type !== 'ENTRY' && m.type !== 'EXIT').length;

    const columns = [
        {
            key: 'createdAt', header: 'Timestamp', width: '140px',
            render: (v: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{new Date(v).toLocaleDateString('pt-AO')}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(v).toLocaleTimeString('pt-AO')}</span>
                </div>
            )
        },
        {
            key: 'product', header: 'Artigo',
            render: (v: any) => (
                <div className="flex items-center gap-2">
                    <div className="p-1 bg-slate-100 text-slate-400"><ShoppingBag size={11} /></div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800">{v?.name || 'Artigo Removido'}</span>
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">{v?.code || 'S/REF'}</span>
                    </div>
                </div>
            )
        },
        {
            key: 'type', header: 'Natureza', width: '120px',
            render: (v: any) => {
                const status = v === 'ENTRY' ? 'success' : v === 'EXIT' ? 'error' : 'warning';
                const label = v === 'ENTRY' ? 'ENTRADA' : v === 'EXIT' ? 'SAÍDA' : 'AJUSTE';
                return <StatusBadge status={status} label={label} />;
            }
        },
        {
            key: 'quantity', header: 'Qtd', width: '80px', align: 'center' as const,
            render: (v: any, row: any) => {
                const color = row.type === 'ENTRY' ? 'text-emerald-700' : row.type === 'EXIT' ? 'text-red-600' : 'text-amber-700';
                const prefix = row.type === 'ENTRY' ? '+' : row.type === 'EXIT' ? '-' : '±';
                return <span className={`text-sm font-black font-mono ${color}`}>{prefix}{v}</span>;
            }
        },
        {
            key: 'reason', header: 'Justificativa Operacional',
            render: (v: any) => <span className="text-[9px] text-slate-500 italic">{v || 'Sem nota operacional registada.'}</span>
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]" id="movimentos-table-print">
            <ContextHeader
                icon={History}
                title="Movimentos de Stock"
                subtitle="Audit Log — Rastreabilidade completa de entradas, saídas e ajustes de inventário"
                breadcrumb={['Sistema', 'Estoque', 'Movimentos']}
                onRefresh={() => {
                    setLoading(true);
                    fetch('/api/stock-movements').then(r => r.json()).then(d => { if (Array.isArray(d)) setMovements(d); }).finally(() => setLoading(false));
                }}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="flex divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0 overflow-x-auto">
                <KPIItem label="TOTAL_MOVIMENTOS" value={movements.length} subLabel="Audit Log Total" />
                <KPIItem label="ENTRADAS_DETETADAS" value={entries} trend="up" trendValue={`${entries} OPS`} />
                <KPIItem label="SAÍDAS_DETETADAS" value={exits} trend="down" trendValue={`${exits} OPS`} />
                <KPIItem label="AJUSTES_MANUAIS" value={adjustments} highlight subLabel="Intervenção Directa" />
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Filtrar por artigo ou motivo..."
                totalRecords={filtered.length}
            >
                <ActionButton
                    icon={xlsLoading ? Loader2 : FileSpreadsheet}
                    label="Exportar Excel"
                    onClick={handleSaveExcel}
                    disabled={xlsLoading}
                />
                <ActionButton
                    icon={pdfLoading ? Loader2 : Download}
                    label="Gerar Relatório PDF"
                    variant="primary"
                    onClick={handleSavePDF}
                    disabled={pdfLoading}
                />
            </FilterBar>

            <div className="flex-1 overflow-hidden p-3 bg-[#f8fafc]">
                <div className="h-full bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                    <ERPTable
                        headers={columns.map(c => c.header)}
                        loading={loading}
                    >
                        {filtered.map((row, i) => (
                            <tr key={row.id || i} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                {columns.map((col, j) => (
                                    <td
                                        key={j}
                                        className={`px-3 py-2 border-r border-slate-100 text-[10px] ${(col as any).align === 'right' ? 'text-right' : (col as any).align === 'center' ? 'text-center' : 'text-left'}`}
                                        style={{ width: col.width }}
                                    >
                                        {col.render ? col.render(row[col.key], row) : (row[col.key] || '—')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </ERPTable>
                </div>
            </div>
        </div>
    );
}
