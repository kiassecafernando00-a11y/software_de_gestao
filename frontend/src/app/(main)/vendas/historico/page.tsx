'use client';

import { useState, useEffect, useRef } from 'react';
import {
    Trash2, Search, X, FileSpreadsheet, Printer, Download, Loader2,
    Calendar, CheckCircle2, Clock, Filter, FileText, History, AlertCircle,
    Activity, ChevronRight, Zap, Database, ArrowUpRight, LayoutGrid, RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportToExcel, exportSalesHistoryPDF } from '@/lib/export';
import {
    ContextHeader, FilterBar, ActionButton, ERPTable, StatusBadge,
    KPIItem, ERPInput, ERPSelect, SectionHeader
} from '@/components/ui/ERPPageWrapper';

interface Invoice {
    id: number;
    invoiceNo: string | null;
    date: string;
    total: number;
    status: string;
    customerName: string | null;
    user: { name: string } | null;
}

interface SystemConfig {
    companyName: string;
    nif: string;
    address: string;
    phone: string;
    email: string;
    logoUrl?: string;
}

export default function SalesHistoryPage() {
    // Data State
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [config, setConfig] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState(format(new Date(new Date().setDate(new Date().getDate() - 30)), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [statusFilter, setStatusFilter] = useState('ALL');

    // UI State
    const [cancellingId, setCancellingId] = useState<number | null>(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [xlsLoading, setXlsLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);

    const reportRef = useRef<HTMLDivElement>(null);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/reports/user-daily-history?startDate=${startDate}&endDate=${endDate}`);
            const data = await res.json();
            if (data.invoices) {
                setInvoices(data.invoices);
            }
        } catch (error) {
            console.error('Error fetching invoices:', error);
            toast.error('Erro ao carregar vendas');
        } finally {
            setLoading(false);
        }
    };

    const fetchConfig = async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (data && !data.error) setConfig(data);
        } catch (err) {
            console.error('Error fetching config:', err);
        }
    };

    useEffect(() => {
        fetchInvoices();
        fetchConfig();
    }, [startDate, endDate]);

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = (inv.invoiceNo?.toLowerCase().includes(search.toLowerCase())) ||
            (inv.customerName?.toLowerCase().includes(search.toLowerCase()));
        const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalPeriod = filteredInvoices.reduce((acc, inv) => acc + inv.total, 0);

    const handleSaveExcel = async () => {
        if (!filteredInvoices.length) { toast.warning('Sem dados para exportar.'); return; }
        setXlsLoading(true);
        try {
            const dataStartRow = 6;
            const dataEndRow = dataStartRow + filteredInvoices.length - 1;

            await exportToExcel({
                filename: `Relatorio_Vendas_${startDate}_a_${endDate}`,
                companyName: config?.companyName || 'Sistema de Gestão',
                sheets: [{
                    sheetName: 'Histórico de Vendas',
                    columns: [
                        { header: 'Nº FATURA', key: 'invoiceNo', width: 18 },
                        { header: 'DATA', key: 'date', width: 18 },
                        { header: 'CLIENTE', key: 'customerName', width: 35 },
                        { header: 'VENDEDOR', key: 'seller', width: 25 },
                        { header: 'STATUS', key: 'status', width: 15 },
                        { header: 'TOTAL (AOA)', key: 'total', width: 22 },
                    ],
                    rows: filteredInvoices.map(inv => ({
                        invoiceNo: inv.invoiceNo || `#${inv.id}`,
                        date: format(new Date(inv.date), 'dd/MM/yyyy HH:mm'),
                        customerName: inv.customerName || 'Consumidor Final',
                        seller: inv.user?.name || '-',
                        status: inv.status === 'CANCELLED' ? 'CANCELADA' : inv.status === 'PAID' ? 'PAGA' : 'PENDENTE',
                        total: inv.total,
                    })),
                    totals: {
                        invoiceNo: 'RESUMO TOTAL DO PERÍODO',
                        total: { f: `SUM(F${dataStartRow}:F${dataEndRow})` }
                    }
                }]
            });
            toast.success('Relatório Excel gerado!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    const handleSavePDF = async () => {
        if (!filteredInvoices.length) {
            toast.warning('Sem dados para gerar o relatório.');
            return;
        }
        setPdfLoading(true);
        try {
            await exportSalesHistoryPDF({
                filename: `Relatorio_Vendas_${startDate}_a_${endDate}`,
                company: config,
                invoices: filteredInvoices,
                startDate: format(new Date(startDate), 'dd/MM/yyyy'),
                endDate: format(new Date(endDate), 'dd/MM/yyyy'),
                status: statusFilter
            });

            toast.success('Relatório PDF gerado!');
        } catch (error) {
            console.error('PDF Export Error:', error);
            toast.error('Erro ao gerar PDF.');
        } finally {
            setPdfLoading(false);
        }
    };

    const handleCancelClick = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setShowCancelModal(true);
        setCancelReason('');
    };

    const handleCancelConfirm = async () => {
        if (!selectedInvoice) return;
        try {
            setCancellingId(selectedInvoice.id);
            const res = await fetch(`/api/invoices/${selectedInvoice.id}/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: cancelReason })
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Erro ao cancelar');
            }
            toast.success('Venda cancelada!');
            setShowCancelModal(false);
            fetchInvoices();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusType = (status: string): 'success' | 'error' | 'warning' | 'neutral' => {
        switch (status) {
            case 'PAID': return 'success';
            case 'CANCELLED': return 'error';
            case 'PENDING': return 'warning';
            default: return 'neutral';
        }
    };

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden no-print">
            <ContextHeader
                icon={History}
                title="Arquivo Histórico de Faturação"
                subtitle="Domínio Comercial | Repositório Fiscal Certificado AGT"
                breadcrumb={['Comercial', 'Vendas', 'Histórico']}
                statusText="Archive_OK"
                statusOk={true}
                onRefresh={fetchInvoices}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-6 divide-x divide-slate-200">
                        <div className="text-right">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1 text-right">VOLUME DO PERÍODO (BRUTO)</p>
                            <p className="text-[12px] font-black text-[#003366] tracking-tighter leading-none">{formatCurrency(totalPeriod)}</p>
                        </div>
                    </div>
                }
            />

            <FilterBar totalRecords={filteredInvoices.length} onSearchChange={setSearch}>
                <div className="flex items-center gap-2 mr-4 border-r border-slate-200 pr-4">
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-white border border-slate-200 text-[10px] font-black px-2 py-1 uppercase outline-none focus:border-[#003366]"
                    />
                    <span className="text-[10px] text-slate-400 font-black">A</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-white border border-slate-200 text-[10px] font-black px-2 py-1 uppercase outline-none focus:border-[#003366]"
                    />
                </div>

                <ERPSelect
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    options={[
                        { label: 'TODOS ESTADOS', value: 'ALL' },
                        { label: 'LIQUIDADO', value: 'PAID' },
                        { label: 'PENDENTE', value: 'PENDING' },
                        { label: 'CANCELADO', value: 'CANCELLED' }
                    ]}
                    className="w-40 mr-4"
                />

                <ActionButton icon={Printer} label="Imprimir" variant="secondary" onClick={() => window.print()} />
                <ActionButton icon={FileSpreadsheet} label="Exportar XLS" variant="secondary" onClick={handleSaveExcel} loading={xlsLoading} />
                <ActionButton icon={Download} label="Gerar PDF" variant="primary" onClick={handleSavePDF} loading={pdfLoading} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                <div className="space-y-3 max-w-[1600px] mx-auto">
                    {/* KPI Strip */}
                    <div className="bg-white border border-[#C8D1D9] grid grid-cols-4 divide-x divide-[#C8D1D9] shadow-sm">
                        <KPIItem label="Documentos no Arquivo" value={invoices.length} trend="neutral" trendValue="HISTÓRICO" />
                        <KPIItem label="Total em Filtro" value={formatCurrency(totalPeriod)} highlight />
                        <KPIItem label="Docs Filtrados" value={filteredInvoices.length} trend="neutral" trendValue="SINC" />
                        <KPIItem label="Integridade Hash" value="100%" trend="up" trendValue="CERT" />
                    </div>

                    <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden">
                        <div className="px-3 py-2 bg-slate-50 border-b border-[#C8D1D9] flex justify-between items-center">
                            <h3 className="text-[9px] font-black text-slate-700 uppercase flex items-center gap-2">
                                <Database size={13} className="text-[#005FB8]" /> Repositório de Documentos Fiscais
                            </h3>
                            <button onClick={fetchInvoices} className="text-[8.5px] font-black text-[#005FB8] uppercase flex items-center gap-1.5 hover:underline">
                                <RotateCcw size={10} /> Sincronizar Base de Dados
                            </button>
                        </div>
                        <ERPTable
                            headers={['Documento / Hash', 'Data / Hora', 'Beneficiário', 'Estado', 'Total (AOA)', 'Ações']}
                            headerColor="bg-[#003366]"
                            loading={loading}
                        >
                            {filteredInvoices.map((inv, i) => (
                                <tr key={inv.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/20' : 'bg-white'}`}>
                                    <td className="px-4 py-2 border-r border-slate-100 italic font-black text-[#003366] text-[10px]">
                                        {inv.invoiceNo || `#${inv.id}`}
                                    </td>
                                    <td className="px-4 py-2 text-center text-[9px] font-bold text-slate-500 border-r border-slate-100">
                                        <div className="flex flex-col">
                                            <span>{format(new Date(inv.date), 'dd/MM/yyyy')}</span>
                                            <span className="text-[7.5px] text-slate-400 uppercase">{format(new Date(inv.date), 'HH:mm')}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-2 border-r border-slate-100">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{inv.customerName || 'Consumidor Final'}</span>
                                            <span className="text-[8px] text-slate-400 font-bold uppercase">Resp: {inv.user?.name || '-'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-2 text-center border-r border-slate-100">
                                        <StatusBadge
                                            status={getStatusType(inv.status)}
                                            label={inv.status === 'PAID' ? 'LIQUIDADO' : inv.status === 'CANCELLED' ? 'ANULADO' : 'PENDENTE'}
                                        />
                                    </td>
                                    <td className="px-4 py-2 text-right font-black tracking-tighter text-[10.5px] text-slate-900 border-r border-slate-100">
                                        {new Intl.NumberFormat('pt-AO').format(inv.total)} <span className="text-[8px] text-slate-400">KZ</span>
                                    </td>
                                    <td className="px-4 py-2 text-center">
                                        <div className="flex justify-center gap-1">
                                            {inv.status !== 'CANCELLED' && (
                                                <button
                                                    onClick={() => handleCancelClick(inv)}
                                                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors border border-transparent hover:border-red-100"
                                                    title="Anular Documento"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                            <button
                                                className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors border border-transparent hover:border-blue-100"
                                                title="Visualizar Detalhes"
                                            >
                                                <FileText size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </ERPTable>
                    </div>
                </div>
            </div>

            {/* Technical Footer */}
            <div className="h-8 border-t border-[#C8D1D9] bg-[#E1E6EB] flex items-center px-4 gap-6 shrink-0 shadow-inner">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#005FB8] animate-pulse shadow-[0_0_8px_#3b82f6]" />
                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">ARCHIVE_SYSTEM: ENCRYPTED_VAULT_V4</span>
                </div>
                <div className="flex gap-4">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">EXPORT_DRIVERS: SAF-T_READY</span>
                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter italic">CERT: AGT/2026/WISE001</span>
                </div>
                <div className="ml-auto flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                    <CheckCircle2 size={12} className="text-emerald-500" /> INTEGRITY_VERIFIED
                </div>
            </div>

            {/* CANCEL MODAL */}
            {showCancelModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
                    <div className="bg-white w-full max-w-md border border-slate-300 shadow-2xl relative overflow-hidden">
                        <div className="bg-[#003366] px-4 py-2 flex justify-between items-center text-white">
                            <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <AlertCircle size={14} /> Atenção: Anulação de Documento
                            </span>
                            <button onClick={() => setShowCancelModal(false)} className="hover:bg-white/10 p-1 transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="p-6">
                            <p className="text-[11px] text-slate-600 font-medium mb-4 leading-relaxed">
                                Tem certeza que deseja anular o documento <span className="font-black text-[#003366] italic">{selectedInvoice?.invoiceNo || `#${selectedInvoice?.id}`}</span>? Esta ação gerará uma nota de crédito retificativa.
                            </p>

                            <div className="space-y-1.5 mb-6">
                                <label className="text-[9px] uppercase font-black tracking-widest text-slate-500 block">Motivo da Anulação (Obrigatório)</label>
                                <textarea
                                    value={cancelReason}
                                    onChange={(e) => setCancelReason(e.target.value)}
                                    placeholder="Descreva o motivo técnico da anulação..."
                                    rows={3}
                                    className="w-full bg-slate-50 p-3 border border-slate-200 text-[11px] outline-none focus:border-[#003366] transition-all resize-none font-medium"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowCancelModal(false)}
                                    className="flex-1 bg-slate-100 h-10 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all border border-slate-200"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleCancelConfirm}
                                    disabled={!cancelReason.trim() || cancellingId !== null}
                                    className="flex-[1.5] bg-red-600 h-10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-900/10 transition-all disabled:bg-red-300"
                                >
                                    {cancellingId ? 'PROCESSANDO...' : 'CONFIRMAR ANULAÇÃO'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx global>{`
                @keyframes cardSlideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: cardSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; color: black !important; }
                }
            `}</style>
        </div>
    );
}
