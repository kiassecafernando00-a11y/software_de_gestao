'use client';

import { useState, useEffect } from 'react';
import { FileDown, ShoppingCart, Coffee, FileSpreadsheet, Loader2, History, TrendingDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { exportToExcel } from '@/lib/export';
import { ContextHeader, FilterBar, ActionButton, ERPSelect } from '@/components/ui/ERPPageWrapper';
import { ERPTable } from '@/components/ui/ERPTable';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function ComprasHistoricoPage() {
    const { settings } = useSettings();
    const [allPurchases, setAllPurchases] = useState<any[]>([]);
    const [filteredPurchases, setFilteredPurchases] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [xlsLoading, setXlsLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [reportType, setReportType] = useState<'MATERIALS' | 'EXPENSES'>('MATERIALS');
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());

    useEffect(() => { fetchData(); }, [reportType]);
    useEffect(() => { filterData(); }, [month, year, allPurchases, searchTerm]);

    async function fetchData() {
        setLoading(true);
        try {
            let data = [];
            if (reportType === 'MATERIALS') {
                const res = await fetch('/api/purchases');
                const raw = await res.json();
                if (Array.isArray(raw)) {
                    data = raw.map((p: any) => ({
                        id: p.id,
                        date: p.date,
                        description: p.items?.[0]?.description || 'Sem descrição',
                        moreItems: p.items?.length > 1 ? p.items.length - 1 : 0,
                        category: p.items?.[0]?.category || '-',
                        supplierName: p.supplier?.name || 'Fornecedor',
                        reference: p.reference || '-',
                        total: p.total,
                        status: p.status,
                        type: 'PURCHASE'
                    }));
                }
            } else {
                const res = await fetch('/api/expenses?limit=1000');
                const raw = await res.json();
                const list = Array.isArray(raw) ? raw : (raw.expenses || []);
                data = list.map((e: any) => ({
                    id: e.id,
                    date: e.createdAt || e.dueDate,
                    description: e.description,
                    moreItems: 0,
                    category: e.category || 'Geral',
                    supplierName: e.supplierName || 'Beneficiário',
                    reference: '-',
                    total: e.amount,
                    status: e.status,
                    type: 'EXPENSE'
                }));
            }
            setAllPurchases(data);
        } catch (err) {
            console.error('FetchData Error:', err);
            setAllPurchases([]);
        } finally {
            setLoading(false);
        }
    }

    function filterData() {
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0, 23, 59, 59);
        const sl = searchTerm.toLowerCase();
        let filtered = allPurchases.filter((p: any) => {
            if (!p.date) return false;
            const d = new Date(p.date);
            if (isNaN(d.getTime())) return false;
            const matchesSearch = [p.description, p.supplierName, p.category, p.reference].some(v => (v || '').toLowerCase().includes(sl));
            return matchesSearch && d >= start && d <= end;
        });
        filtered.sort((a, b) => (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0));
        setFilteredPurchases(filtered);
    }

    const handleCancel = async (item: any) => {
        if (!window.confirm('Tem certeza que deseja ANULAR este registro? O valor será estornado ao caixa.')) return;
        try {
            const endpoint = item.type === 'PURCHASE' ? `/api/purchases/${item.id}/cancel` : `/api/expenses/${item.id}/cancel`;
            const method = item.type === 'PURCHASE' ? 'PUT' : 'POST';
            const res = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: 'Cancelamento manual' }) });
            if (res.ok) { toast.success('Anulado com sucesso!'); fetchData(); }
            else { const err = await res.json(); toast.error('Erro ao anular: ' + (err.error || 'Erro desconhecido')); }
        } catch { toast.error('Erro ao conectar com o servidor.'); }
    };

    const drawHeader = (doc: jsPDF, title: string) => {
        doc.setFontSize(14); doc.setFont('helvetica', 'bold');
        doc.text(settings?.companyName || 'Empresa', 14, 15);
        doc.setFontSize(9); doc.setFont('helvetica', 'normal');
        doc.text(settings?.address || '-', 14, 20);
        doc.text(`NIF: ${settings?.nif || '-'} | Tel: ${settings?.phone || '-'}`, 14, 25);
        doc.setLineWidth(0.5); doc.line(14, 33, 196, 33);
        doc.setFontSize(16); doc.setFont('helvetica', 'bold'); doc.text(title, 14, 45);
        doc.setFontSize(10); doc.setFont('helvetica', 'normal');
        doc.text(`Período: ${MONTHS[month]} de ${year}`, 14, 51);
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        const title = reportType === 'MATERIALS' ? 'Relatório de Compras (Materiais)' : 'Relatório de Despesas Diárias';
        drawHeader(doc, title);
        const cols = reportType === 'MATERIALS' ? ['Data', 'Descrição', 'Fornecedor', 'Ref.', 'Total'] : ['Data', 'Descrição', 'Categoria', 'Beneficiário', 'Valor'];
        const rows = filteredPurchases.map(p => reportType === 'MATERIALS'
            ? [format(new Date(p.date), 'dd/MM/yyyy'), p.description + (p.moreItems > 0 ? ` (+${p.moreItems})` : ''), p.supplierName, p.reference, new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(p.total)]
            : [format(new Date(p.date), 'dd/MM/yyyy'), p.description, p.category, p.supplierName, new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(p.total)]
        );
        autoTable(doc, { head: [cols], body: rows, startY: 58, theme: 'grid', headStyles: { fillColor: [0, 51, 102] }, styles: { fontSize: 9 } });
        const total = filteredPurchases.reduce((a, b) => a + (b.total || 0), 0);
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        doc.setFontSize(12); doc.setFont('helvetica', 'bold');
        doc.text(`Total: ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(total)}`, 14, finalY);
        doc.save(`relatorio_${reportType === 'MATERIALS' ? 'compras' : 'despesas'}_${year}_${month + 1}.pdf`);
    };

    const handleExportExcel = async () => {
        if (!filteredPurchases.length) { toast.warning('Sem dados para exportar.'); return; }
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `${reportType === 'MATERIALS' ? 'Compras_Materiais' : 'Despesas_Diarias'}_${year}_${month + 1}`,
                sheets: [{
                    sheetName: reportType === 'MATERIALS' ? 'Compras de Materiais' : 'Despesas Diárias',
                    columns: reportType === 'MATERIALS' ? [
                        { header: 'Data', key: 'date', width: 14 },
                        { header: 'Descrição', key: 'description', width: 40 },
                        { header: 'Fornecedor', key: 'supplierName', width: 28 },
                        { header: 'Referência', key: 'reference', width: 16 },
                        { header: 'Total (AOA)', key: 'total', width: 20 },
                        { header: 'Status', key: 'status', width: 14 },
                    ] : [
                        { header: 'Data', key: 'date', width: 14 },
                        { header: 'Descrição', key: 'description', width: 40 },
                        { header: 'Categoria', key: 'category', width: 20 },
                        { header: 'Beneficiário', key: 'supplierName', width: 28 },
                        { header: 'Valor (AOA)', key: 'total', width: 20 },
                    ],
                    rows: filteredPurchases.map(p => ({
                        date: p.date ? format(new Date(p.date), 'dd/MM/yyyy') : '-',
                        description: p.description + (p.moreItems > 0 ? ` (+${p.moreItems})` : ''),
                        supplierName: p.supplierName || '-',
                        reference: p.reference || '-',
                        total: p.total,
                        status: p.status === 'CANCELLED' ? 'Cancelado' : 'Ativo',
                        category: p.category || '-',
                    })),
                    totals: { date: 'TOTAL', total: filteredPurchases.reduce((a, b) => a + (b.total || 0), 0) }
                }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    const fmtAOA = (v: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v);

    const totalAtivo = filteredPurchases.filter(p => p.status !== 'CANCELLED').reduce((a, b) => a + (b.total || 0), 0);

    const columns = [
        { key: 'date', header: 'Data', width: '90px', render: (_: any, row: any) => row.date ? new Date(row.date).toLocaleDateString('pt-AO') : '-' },
        {
            key: 'description', header: 'Descrição', render: (_: any, row: any) => (
                <span>
                    {row.status === 'CANCELLED' && <span className="text-red-600 font-black text-[8px] mr-1.5 border border-red-200 px-1 bg-red-50">[ANULADO]</span>}
                    <span className={row.status === 'CANCELLED' ? 'line-through text-slate-400' : ''}>{row.description || 'Sem descrição'}</span>
                    {row.moreItems > 0 && <span className="text-[9px] text-slate-400 ml-1">(+{row.moreItems} itens)</span>}
                </span>
            )
        },
        ...(reportType === 'EXPENSES' ? [{ key: 'category', header: 'Categoria', width: '120px' }] : []),
        { key: 'supplierName', header: reportType === 'MATERIALS' ? 'Fornecedor' : 'Beneficiário', width: '160px' },
        ...(reportType === 'MATERIALS' ? [{ key: 'reference', header: 'Ref.', width: '90px' }] : []),
        {
            key: 'total', header: 'Total', width: '130px', align: 'right' as const,
            render: (_: any, row: any) => (
                <span className={`font-black font-mono ${row.status === 'CANCELLED' ? 'line-through text-slate-400' : 'text-emerald-700'}`}>
                    {fmtAOA(row.total)}
                </span>
            )
        },
        {
            key: '_actions', header: 'Ações', width: '70px', align: 'center' as const,
            render: (_: any, row: any) => row.status !== 'CANCELLED' ? (
                <button onClick={() => handleCancel(row)} className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border border-red-200 text-red-600 hover:bg-red-50 transition-colors">
                    Anular
                </button>
            ) : null
        },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={History}
                title={reportType === 'MATERIALS' ? 'Histórico de Compras de Materiais' : 'Histórico de Despesas Diárias'}
                subtitle="Gestão de Aquisições e Despesas — Visualize e exporte registros por período"
                breadcrumb={['Sistema', 'Compras', 'Histórico']}
                onRefresh={fetchData}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="grid grid-cols-4 divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0">
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total do Período</span>
                    <span className="text-base font-black text-emerald-700 font-mono tracking-tighter">{fmtAOA(totalAtivo)}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Registos</span>
                    <span className="text-base font-black text-slate-800">{filteredPurchases.length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Anulados</span>
                    <span className="text-base font-black text-red-600">{filteredPurchases.filter(p => p.status === 'CANCELLED').length}</span>
                </div>
                <div className="p-3 flex flex-col">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Período</span>
                    <span className="text-base font-black text-[#003366] tracking-tighter">{MONTHS[month]} / {year}</span>
                </div>
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Pesquisar por descrição, fornecedor, referência..."
                totalRecords={filteredPurchases.length}
                leftContent={
                    <div className="flex items-center gap-1">
                        {/* Tab switcher */}
                        <button
                            onClick={() => setReportType('MATERIALS')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest border transition-colors ${reportType === 'MATERIALS' ? 'bg-[#003366] text-white border-[#003366]' : 'bg-white text-slate-600 border-[#C8D1D9] hover:bg-slate-50'}`}
                        >
                            <ShoppingCart size={11} /> Materiais
                        </button>
                        <button
                            onClick={() => setReportType('EXPENSES')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest border transition-colors ${reportType === 'EXPENSES' ? 'bg-[#003366] text-white border-[#003366]' : 'bg-white text-slate-600 border-[#C8D1D9] hover:bg-slate-50'}`}
                        >
                            <TrendingDown size={11} /> Despesas
                        </button>
                        <div className="w-px h-5 bg-[#C8D1D9] mx-1" />
                        <ERPSelect value={month} onChange={e => setMonth(Number(e.target.value))} className="w-32">
                            {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                        </ERPSelect>
                        <ERPSelect value={year} onChange={e => setYear(Number(e.target.value))} className="w-20">
                            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => <option key={y} value={y}>{y}</option>)}
                        </ERPSelect>
                    </div>
                }
            >
                <ActionButton icon={FileDown} label="PDF" variant="secondary" onClick={exportPDF} />
                <ActionButton icon={xlsLoading ? Loader2 : FileSpreadsheet} label="Excel" variant="secondary" onClick={handleExportExcel} disabled={xlsLoading} />
            </FilterBar>

            <div className="flex-1 overflow-hidden">
                <ERPTable columns={columns} data={filteredPurchases} loading={loading} />
            </div>
        </div>
    );
}
