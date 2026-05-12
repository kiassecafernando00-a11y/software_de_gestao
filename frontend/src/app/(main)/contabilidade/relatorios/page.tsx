'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    FileText,
    Download,
    Printer,
    PieChart,
    TrendingUp,
    Shield,
    RefreshCw,
    Activity,
    Target,
    Zap,
    FileSpreadsheet,
    Loader2,
    LayoutDashboard
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import { exportToExcel } from '@/lib/export';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    ActionButton,
    SectionHeader,
    ERPTable
} from '@/components/ui/ERPPageWrapper';

export default function AccountingReportsPage() {
    const router = useRouter();
    const [reportType, setReportType] = useState<'DRE' | 'BALANCE' | 'TRIAL'>('DRE');
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [xlsLoading, setXlsLoading] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchReport();
    }, [reportType]);

    const fetchReport = async () => {
        setData(null);
        setLoading(true);
        try {
            const endpoint =
                reportType === 'DRE' ? '/api/accounting/reports/dre' :
                    reportType === 'BALANCE' ? '/api/accounting/reports/balance-sheet' :
                        '/api/accounting/reports/trial-balance';

            const res = await fetch(endpoint);
            if (res.ok) setData(await res.json());
            else toast.error('Falha ao obter dados do servidor');
        } catch (error) {
            toast.error('Erro ao carregar relatório');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!reportRef.current) return;
        setPdfLoading(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const reportTitle = reportType === 'DRE' ? 'DRE' : reportType === 'BALANCE' ? 'Balanco_Patrimonial' : 'Balancete_Verificacao';
            await html2pdf().set({
                margin: 10,
                filename: `${reportTitle}_${new Date().getFullYear()}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
            }).from(reportRef.current).save();
            toast.success('PDF exportado com sucesso!');
        } catch { toast.error('Erro ao gerar PDF.'); }
        finally { setPdfLoading(false); }
    };

    const handleSaveExcel = async () => {
        if (!data) { toast.warning('Carregue primeiro o relatório.'); return; }
        setXlsLoading(true);
        try {
            if (reportType === 'DRE') {
                const rows = [
                    { descricao: 'PROVEITOS E GANHOS (CLASSE 6)', valor: data?.revenue?.total || 0 },
                    ...Object.entries(data?.revenue?.accounts || {}).map(([k, v]: any) => ({ descricao: `  ${k}`, valor: v })),
                    { descricao: 'CUSTOS DAS VENDAS E SERVIÇOS (7.1)', valor: -(data?.costs?.total || 0) },
                    { descricao: 'MARGEM BRUTA', valor: data?.grossProfit || 0 },
                    { descricao: 'GASTOS ADMINISTRATIVOS E OPERACIONAIS', valor: -(data?.expenses?.total || 0) },
                    ...Object.entries(data?.expenses?.accounts || {}).map(([k, v]: any) => ({ descricao: `  ${k}`, valor: -v })),
                    { descricao: 'RESULTADO LÍQUIDO DO EXERCÍCIO', valor: data?.netProfit || 0 },
                ];
                await exportToExcel({ filename: 'DRE', sheets: [{ sheetName: 'Demonstração Resultados', columns: [{ header: 'Descrição', key: 'descricao', width: 55 }, { header: 'Valor (AOA)', key: 'valor', width: 22 }], rows }] });
            } else if (reportType === 'BALANCE') {
                const rows = [
                    { descricao: '=== ACTIVO (Aplicações) ===', valor: '' },
                    ...(data?.assets?.accounts || []).map((a: any) => ({ descricao: a.name, valor: a.amount })),
                    { descricao: 'TOTAL DO ACTIVO', valor: data?.assets?.total || 0 },
                    { descricao: '', valor: '' },
                    { descricao: '=== PASSIVO E CAPITAL (Origens) ===', valor: '' },
                    ...(data?.liabilities?.accounts || []).map((a: any) => ({ descricao: a.name, valor: a.amount })),
                    ...(data?.equity?.accounts || []).map((a: any) => ({ descricao: a.name, valor: a.amount })),
                    { descricao: 'TOTAL ORIGENS', valor: (data?.liabilities?.total || 0) + (data?.equity?.total || 0) },
                ];
                await exportToExcel({ filename: 'Balanco_Patrimonial', sheets: [{ sheetName: 'Balanço Patrimonial', columns: [{ header: 'Descrição', key: 'descricao', width: 55 }, { header: 'Valor (AOA)', key: 'valor', width: 22 }], rows }] });
            } else {
                const rows = (Array.isArray(data) ? data : []).map((row: any) => ({ code: row.code, name: row.name, debit: row.debit, credit: row.credit, balance: row.balance }));
                await exportToExcel({ filename: 'Balancete_Verificacao', sheets: [{ sheetName: 'Balancete', columns: [{ header: 'Código', key: 'code', width: 10 }, { header: 'Conta', key: 'name', width: 45 }, { header: 'Débitos (AOA)', key: 'debit', width: 22 }, { header: 'Créditos (AOA)', key: 'credit', width: 22 }, { header: 'Saldo (AOA)', key: 'balance', width: 22 }], rows }] });
            }
            toast.success('Excel exportado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                title="Relatórios Contábeis"
                subtitle="Análise Financeira e Demonstrações de Resultados"
                icon={FileText}
                onBack={() => router.push('/contabilidade')}
                breadcrumb={['Contabilidade', 'Relatórios']}
            >
                <div className="flex gap-2">
                    <ActionButton
                        icon={Printer}
                        label="Imprimir"
                        variant="secondary"
                        onClick={handlePrint}
                    />
                    <ActionButton
                        icon={xlsLoading ? Loader2 : FileSpreadsheet}
                        label="Exportar Excel"
                        variant="secondary"
                        disabled={xlsLoading}
                        onClick={handleSaveExcel}
                        className={xlsLoading ? "animate-spin" : ""}
                    />
                    <ActionButton
                        icon={pdfLoading ? Loader2 : Download}
                        label="Exportar PDF"
                        variant="primary"
                        disabled={pdfLoading}
                        onClick={handleSavePDF}
                        className={pdfLoading ? "animate-spin" : ""}
                    />
                </div>
            </ContextHeader>

            <FilterBar>
                <div className="flex gap-2 p-1 bg-slate-100 border border-slate-200">
                    {[
                        { id: 'DRE', name: 'Demonstração de Resultados (DRE)', icon: TrendingUp },
                        { id: 'BALANCE', name: 'Balanço Patrimonial', icon: PieChart },
                        { id: 'TRIAL', name: 'Balancete de Verificação', icon: Shield }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setReportType(tab.id as any)}
                            className={`flex items-center gap-2 px-6 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${reportType === tab.id
                                ? 'bg-white text-[#003366] shadow-sm border border-slate-200'
                                : 'text-slate-500 hover:bg-white/50'
                                }`}
                        >
                            <tab.icon size={14} />
                            {tab.name}
                        </button>
                    ))}
                </div>
            </FilterBar>

            <div className="bg-white border border-slate-200 p-8 min-h-[600px] relative shadow-lg overflow-x-auto" ref={reportRef}>
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 grayscale opacity-40">
                        <RefreshCw size={48} className="animate-spin text-slate-400 mb-4" strokeWidth={1} />
                        <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">Processando matriz financeira...</p>
                    </div>
                ) : data ? (
                    <div className="max-w-5xl mx-auto">
                        {reportType === 'DRE' && (
                            <div className="animate-in fade-in duration-500">
                                <div className="text-center mb-12 pb-8 border-bottom border-slate-100">
                                    <h2 className="text-2xl font-black uppercase tracking-tighter text-[#003366] mb-2">Demonstração de Resultados</h2>
                                    <div className="flex justify-center items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        <span className="bg-slate-50 px-3 py-1 border border-slate-100 text-slate-600">Exercício {new Date().getFullYear()}</span>
                                        <span>Moeda: Kwanza (AOA)</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <ReportRow label="PROVEITOS E GANHOS (CLASSE 6)" value={data?.revenue?.total || 0} bold />
                                    <div className="ml-8 space-y-2 border-l-2 border-slate-50 pl-8 my-4">
                                        {data?.revenue?.accounts && Object.entries(data.revenue.accounts).map(([name, val]: any) => (
                                            <ReportRow key={name} label={name} value={val} small />
                                        ))}
                                    </div>

                                    <ReportRow label="CUSTOS DAS VENDAS E SERVIÇOS (7.1)" value={-(data?.costs?.total || 0)} bold />

                                    <div className="h-px bg-slate-100 my-8" />
                                    <ReportRow label="MARGEM BRUTA / RESULTADO BRUTO" value={data?.grossProfit || 0} highlighted />

                                    <div className="h-px bg-slate-100 my-8" />
                                    <ReportRow label="GASTOS ADMINISTRATIVOS E OPERACIONAIS" value={-(data?.expenses?.total || 0)} bold />
                                    <div className="ml-8 space-y-2 border-l-2 border-slate-50 pl-8 my-4">
                                        {data?.expenses?.accounts && Object.entries(data.expenses.accounts).map(([name, val]: any) => (
                                            <ReportRow key={name} label={name} value={-val} small />
                                        ))}
                                    </div>

                                    <div className="mt-16 p-10 bg-slate-50 border border-slate-200 flex justify-between items-center shadow-sm">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 bg-white border border-slate-200 flex items-center justify-center text-[#003366]">
                                                <Target size={28} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black uppercase tracking-tight text-[#003366]">Resultado Líquido do Exercício</h3>
                                                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-1">Demonstração final de ganhos e perdas</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-5xl font-black text-[#003366] tracking-tighter leading-none">{formatCurrency(data?.netProfit || 0)}</span>
                                            <p className="text-[9px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Valores expressos em AOA</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {reportType === 'BALANCE' && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 animate-in fade-in duration-500">
                                <div className="space-y-8">
                                    <h3 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] border-b border-emerald-50 pb-4 flex items-center gap-4">
                                        <TrendingUp size={18} /> ACTIVO (Aplicações)
                                    </h3>
                                    <div className="space-y-3">
                                        {data?.assets?.accounts?.map((acc: any, i: number) => (
                                            <ReportRow key={i} label={acc.name} value={acc.amount} />
                                        ))}
                                    </div>
                                    <div className="pt-8 mt-auto">
                                        <div className="p-6 bg-emerald-50 border border-emerald-100 flex justify-between items-center shadow-sm">
                                            <span className="font-black text-[10px] text-emerald-700 uppercase tracking-widest">TOTAL DO ACTIVO</span>
                                            <span className="text-3xl font-black text-emerald-900 tracking-tighter">{formatCurrency(data?.assets?.total || 0)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <h3 className="text-xs font-black text-amber-600 uppercase tracking-[0.2em] border-b border-amber-50 pb-4 flex items-center gap-4">
                                        <Shield size={18} /> PASSIVO & CAPITAL
                                    </h3>
                                    <div className="space-y-6">
                                        <div className="space-y-3">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Exigível / Terceiros</p>
                                            {data?.liabilities?.accounts?.map((acc: any, i: number) => (
                                                <ReportRow key={i} label={acc.name} value={acc.amount} />
                                            ))}
                                        </div>

                                        <div className="space-y-3 pt-6 border-t border-slate-50">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Capitais Próprios</p>
                                            {data?.equity?.accounts?.map((acc: any, i: number) => (
                                                <ReportRow key={i} label={acc.name} value={acc.amount} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pt-8 mt-auto">
                                        <div className="p-6 bg-amber-50 border border-amber-100 flex justify-between items-center shadow-sm">
                                            <span className="font-black text-[10px] text-amber-700 uppercase tracking-widest">TOTAL DAS ORIGENS</span>
                                            <span className="text-3xl font-black text-amber-900 tracking-tighter">{formatCurrency((data?.liabilities?.total || 0) + (data?.equity?.total || 0))}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {reportType === 'TRIAL' && (
                            <div className="animate-in fade-in duration-500">
                                <div className="text-center mb-12">
                                    <h2 className="text-xl font-black uppercase tracking-tighter text-[#003366]">Balancete de Verificação</h2>
                                    <p className="text-[9px] font-bold text-slate-400 flex items-center justify-center gap-2 mt-2 uppercase tracking-widest">
                                        <Zap size={14} className="text-amber-500" /> Variação acumulada de movimentos e saldos correntes
                                    </p>
                                </div>

                                <ERPTable>
                                    <thead>
                                        <tr className="bg-slate-50">
                                            <th className="text-left py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Cód.</th>
                                            <th className="text-left py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Rubrica Contabilística</th>
                                            <th className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-emerald-600">Débitos</th>
                                            <th className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-red-600">Créditos</th>
                                            <th className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-700">Saldo Final</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {Array.isArray(data) && data.map((row: any) => (
                                            <tr key={row.code} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="py-4 px-6 font-mono font-bold text-slate-400 text-xs">{row.code}</td>
                                                <td className="py-4 px-6 font-black text-[13px] text-slate-700">{row.name}</td>
                                                <td className="py-4 px-6 text-right text-emerald-600 font-black font-mono text-sm">{formatCurrency(row.debit)}</td>
                                                <td className="py-4 px-6 text-right text-red-600 font-black font-mono text-sm">({formatCurrency(row.credit)})</td>
                                                <td className="py-4 px-6 text-right text-slate-900 font-black font-mono text-base tracking-tighter">
                                                    {formatCurrency(row.balance)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </ERPTable>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-40 grayscale opacity-40">
                        <LayoutDashboard size={64} className="text-slate-300 mb-6" strokeWidth={1} />
                        <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">Selecione um mapa financeiro para inspeção</p>
                        <p className="text-[9px] font-bold text-slate-300 mt-2 uppercase tracking-widest">Os dados serão gerados em tempo-real</p>
                    </div>
                )}
            </div>
        </ERPPageWrapper>
    );
}

function ReportRow({ label, value, bold, highlighted, small }: any) {
    return (
        <div className={`
            flex justify-between items-center transition-all duration-300
            ${highlighted ? 'p-6 bg-slate-50 border border-slate-200' : 'py-2'}
        `}>
            <span className={`
                uppercase tracking-widest
                ${highlighted ? 'text-sm font-black text-[#003366]' : small ? 'text-[9px] font-bold text-slate-400' : 'text-[11px] font-black text-slate-500'}
            `}>
                {label}
            </span>
            <span className={`
                font-black font-mono tracking-tighter
                ${highlighted ? 'text-2xl text-[#003366]' : small ? 'text-sm text-slate-400' : 'text-base text-slate-700'}
                ${value < 0 ? 'text-red-600' : ''}
            `}>
                {value < 0 ? `(${formatCurrency(Math.abs(value))})` : formatCurrency(value)}
            </span>
        </div>
    );
}
