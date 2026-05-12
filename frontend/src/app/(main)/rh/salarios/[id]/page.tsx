'use client';

import { useState, useEffect, use, useMemo } from 'react';
import {
    Save, Printer, ArrowLeft, Banknote, CheckCircle2, User, Wallet,
    RotateCcw, FileSpreadsheet, Loader2, Info, Search, Filter,
    MoreHorizontal, TrendingDown, TrendingUp, DollarSign, Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { exportToExcel } from '@/lib/export';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    KPIItem,
    StatusBadge,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';

// --- Interfaces ---
interface PayrollItem {
    id: string;
    user: {
        name: string;
        jobTitle?: string;
        nif?: string;
        bankDetails?: string;
    };
    baseSalary: number;
    bonus: number;
    deductions: number;
    netSalary: number;
    status?: 'PENDING' | 'PAID';
}

interface PayrollData {
    id: string;
    year: number;
    month: number;
    status: 'Draft' | 'PENDING' | 'PAID';
    items: PayrollItem[];
}

interface SettingsData {
    logoUrl?: string;
    companyName?: string;
    address?: string;
    nif?: string;
}

// --- Helper Components ---
const PayslipTemplate = ({ item, copyType, settings, monthName, year }: { item: PayrollItem, copyType: string, settings: SettingsData | null, monthName: string, year: number }) => (
    <div className="payslip-container" style={{
        border: '1px solid #000',
        padding: '15mm',
        fontFamily: "'Times New Roman', serif",
        height: '148mm', // A5 height roughly
        backgroundColor: 'white',
        color: '#000',
        display: 'flex',
        flexDirection: 'column',
        pageBreakInside: 'avoid',
        position: 'relative',
        boxSizing: 'border-box'
    }}>
        {/* Header Timbrado */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid black', pb: '4mm', mb: '4mm' }}>
            <div style={{ display: 'flex', gap: '5mm', alignItems: 'center' }}>
                {settings?.logoUrl && (
                    <img src={settings.logoUrl} style={{ height: '15mm', filter: 'grayscale(1)' }} alt="Logo" />
                )}
                <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '12pt', fontWeight: 'bold', textTransform: 'uppercase' }}>{settings?.companyName || 'NOME DA EMPRESA'}</div>
                    <div style={{ fontSize: '8pt', textTransform: 'uppercase' }}>{settings?.address || 'ENDEREÇO'}</div>
                    <div style={{ fontSize: '8pt' }}>NIF: {settings?.nif || '---'}</div>
                </div>
            </div>
            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14pt', fontWeight: 'black', textTransform: 'uppercase' }}>RECIBO DE SALÁRIO</div>
                <div style={{ fontSize: '9pt', fontWeight: 'bold' }}>{monthName.toUpperCase()} {year}</div>
                <div style={{ fontSize: '7pt', border: '1px solid black', px: '2mm', mt: '2mm', display: 'inline-block' }}>{copyType}</div>
            </div>
        </div>

        {/* Dados do Colaborador */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.5fr', border: '1px solid black', p: '2mm', mb: '5mm', fontSize: '9pt' }}>
            <div style={{ borderRight: '1px solid black', px: '2mm' }}>
                <span style={{ fontSize: '7pt', fontWeight: 'bold', display: 'block' }}>COLABORADOR</span>
                <span style={{ fontWeight: 'bold' }}>{item.user.name.toUpperCase()}</span>
            </div>
            <div style={{ borderRight: '1px solid black', px: '2mm' }}>
                <span style={{ fontSize: '7pt', fontWeight: 'bold', display: 'block' }}>NIF</span>
                <span>{item.user.nif || '---'}</span>
            </div>
            <div style={{ px: '2mm' }}>
                <span style={{ fontSize: '7pt', fontWeight: 'bold', display: 'block' }}>CARGO / FUNÇÃO</span>
                <span>{item.user.jobTitle || '---'}</span>
            </div>
        </div>

        {/* Tabela de Vencimentos */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', flex: 1 }}>
            <thead>
                <tr style={{ borderBottom: '1px solid black' }}>
                    <th style={{ textAlign: 'left', p: '2mm' }}>DESCRIÇÃO DOS VENCIMENTOS</th>
                    <th style={{ textAlign: 'right', p: '2mm', width: '25%' }}>DÉBITO</th>
                    <th style={{ textAlign: 'right', p: '2mm', width: '25%' }}>CRÉDITO</th>
                </tr>
            </thead>
            <tbody>
                <tr style={{ borderBottom: '1px dotted #ccc' }}>
                    <td style={{ p: '2mm' }}>Salário Base Bruto</td>
                    <td style={{ textAlign: 'right' }}></td>
                    <td style={{ textAlign: 'right' }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.baseSalary)}</td>
                </tr>
                {item.bonus > 0 && (
                    <tr style={{ borderBottom: '1px dotted #ccc' }}>
                        <td style={{ p: '2mm' }}>Subsídios e Bónus de Desempenho</td>
                        <td style={{ textAlign: 'right' }}></td>
                        <td style={{ textAlign: 'right' }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.bonus)}</td>
                    </tr>
                )}
                {item.deductions > 0 && (
                    <tr style={{ borderBottom: '1px dotted #ccc' }}>
                        <td style={{ p: '2mm' }}>Retenções (IRT / INSS / Faltas)</td>
                        <td style={{ textAlign: 'right' }}>{new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.deductions)}</td>
                        <td style={{ textAlign: 'right' }}></td>
                    </tr>
                )}
            </tbody>
        </table>

        {/* Rodapé e Totais */}
        <div style={{ borderTop: '2px solid black', pt: '4mm', mt: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '8pt', width: '60%' }}>
                <p>Recebi a quantia de: <strong>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(item.netSalary)}</strong></p>
                <div style={{ mt: '4mm', borderBottom: '1px solid black', width: '80%', height: '10mm' }}></div>
                <span style={{ fontSize: '7pt' }}>ASSINATURA DO BENEFICIÁRIO</span>
            </div>
            <div style={{ textAlign: 'right' }}>
                <div style={{ border: '2px solid black', p: '3mm', display: 'inline-block', textAlign: 'center' }}>
                    <span style={{ fontSize: '8pt', display: 'block', fontWeight: 'bold' }}>TOTAL LÍQUIDO</span>
                    <span style={{ fontSize: '14pt', fontWeight: 'black' }}>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(item.netSalary)}</span>
                </div>
            </div>
        </div>
    </div>
);

export default function PayrollDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [payroll, setPayroll] = useState<PayrollData | null>(null);
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState<PayrollItem[]>([]);
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Print State
    const [printMode, setPrintMode] = useState<'SHEET' | 'INDIVIDUAL'>('SHEET');
    const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
    const [selectedItem, setSelectedItem] = useState<PayrollItem | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [pRes, sRes] = await Promise.all([
                    fetch(`/api/hr/payrolls/${id}`),
                    fetch('/api/settings')
                ]);

                if (pRes.ok) {
                    const data = await pRes.json();
                    setPayroll(data);
                    setItems(data.items);
                }
                if (sRes.ok) setSettings(await sRes.json());
            } catch (error) {
                console.error(error);
                toast.error('Erro ao carregar dados.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleUpdateItem = (index: number, field: 'bonus' | 'deductions', value: string) => {
        const newItems = [...items];
        const val = parseFloat(value) || 0;
        newItems[index][field] = val;
        newItems[index].netSalary = newItems[index].baseSalary + newItems[index].bonus - newItems[index].deductions;
        setItems(newItems);
    };

    const handleSaveChanges = async () => {
        try {
            const res = await fetch(`/api/hr/payrolls/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'UPDATE_ITEMS', items })
            });
            if (res.ok) {
                toast.success('Alterações salvas!');
                const data = await res.json();
                setPayroll(data);
            } else {
                throw new Error('Falha ao salvar');
            }
        } catch (error) {
            toast.error('Erro ao salvar alterações');
        }
    };

    // Modals
    const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; items: PayrollItem[]; type: 'INDIVIDUAL' | 'BULK'; total: number } | null>(null);
    const [paymentMethodForPayroll, setPaymentMethodForPayroll] = useState('CASH');

    const handleOpenPayment = (selectedItems: PayrollItem[], type: 'INDIVIDUAL' | 'BULK') => {
        const total = selectedItems.reduce((acc, curr) => acc + curr.netSalary, 0);
        setPaymentModal({ isOpen: true, items: selectedItems, type, total });
        setPaymentMethodForPayroll('CASH');
    };

    const handleConfirmPayment = async () => {
        if (!paymentModal || !payroll) return;

        try {
            const res = await fetch(`/api/hr/payrolls/${payroll.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'PAY_ITEMS',
                    items: paymentModal.items.map(i => i.id),
                    paymentMethod: paymentMethodForPayroll
                })
            });

            if (res.ok) {
                toast.success('Pagamento registrado com sucesso!');
                const updatedPayroll = await res.json();
                const paidIds = paymentModal.items.map(i => i.id);
                setItems(prev => prev.map(p => paidIds.includes(p.id) ? { ...p, status: 'PAID' } : p));
                setPayroll(updatedPayroll);
                setPaymentModal(null);
            } else {
                toast.error('Erro ao processar pagamento');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão');
        }
    };

    const handleBulkPayment = () => {
        const pendingItems = items.filter(item => item.status !== 'PAID');
        if (pendingItems.length === 0) {
            toast.info('Não há itens pendentes para pagamento.');
            return;
        }
        handleOpenPayment(pendingItems, 'BULK');
    };

    const handleReopenPayroll = async () => {
        if (!window.confirm('Tem certeza que deseja reabrir esta folha? O status voltará para "Em Aberto".')) return;
        try {
            const res = await fetch(`/api/hr/payrolls/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'REOPEN' })
            });
            if (res.ok) {
                toast.success('Folha reaberta!');
                const data = await res.json();
                setPayroll(data);
                setItems(prevItems => prevItems.map(item => ({ ...item, status: 'PENDING' })));
            } else {
                toast.error('Erro ao reabrir folha');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    const handlePrint = (mode: 'SHEET' | 'INDIVIDUAL', item: PayrollItem | null = null) => {
        setPrintMode(mode);
        setOrientation(mode === 'SHEET' ? 'landscape' : 'portrait');
        setSelectedItem(item);
        setTimeout(() => window.print(), 200);
    };

    const [xlsLoading, setXlsLoading] = useState(false);
    const handleSaveExcel = async () => {
        if (!payroll) return;
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `Folha_Salarios_${monthName}_${payroll.year}`,
                sheets: [{
                    sheetName: `${monthName} ${payroll.year}`,
                    columns: [
                        { header: '#', key: 'idx', width: 5 },
                        { header: 'Funcionário', key: 'name', width: 28 },
                        { header: 'Cargo', key: 'jobTitle', width: 24 },
                        { header: 'Salário Base (AOA)', key: 'baseSalary', width: 22 },
                        { header: 'Líquido (AOA)', key: 'netSalary', width: 18 },
                        { header: 'Status', key: 'status', width: 12 },
                    ],
                    rows: items.map((item, idx) => ({
                        idx: idx + 1,
                        name: item.user.name,
                        jobTitle: item.user.jobTitle || '-',
                        baseSalary: item.baseSalary,
                        netSalary: item.netSalary,
                        status: item.status === 'PAID' ? 'Pago' : 'Pendente',
                    }))
                }]
            });
            toast.success('Excel guardado com sucesso!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    const monthName = useMemo(() => {
        if (!payroll) return '';
        return new Date(payroll.year, payroll.month - 1).toLocaleString('pt-AO', { month: 'long' });
    }, [payroll]);

    const printStylesCss = useMemo(() => `
      @media print {
        @page { size: ${orientation} !important; margin: 10mm; }
        body { background: white !important; -webkit-print-color-adjust: exact; }
        .no-print { display: none !important; }
        .print-only { display: block !important; }
        #printable-root { width: 100%; }
      }
      @media screen {
        .print-only { display: none !important; }
      }
    `, [orientation]);

    const filteredItems = items.filter(it =>
        it.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        it.user.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return null; // ContextHeader will handle visuals

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9] p-6 animate-fade-in no-print">
            <style>{printStylesCss}</style>

            <div className="max-w-[1600px] mx-auto w-full flex flex-col gap-6">

                {/* Custom Context Header for Detail */}
                <div className="bg-white border border-[#C8D1D9] shadow-sm p-6 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <button onClick={() => router.push('/rh/salarios')} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <div className="flex flex-col">
                            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none">
                                Detalhamento da Folha <span className="text-[#005FB8]">#{id.substring(0, 4).toUpperCase()}</span>
                            </h1>
                            <div className="flex items-center gap-2 mt-2">
                                <StatusBadge status={payroll?.status || 'Draft'} />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l pl-2">
                                    Competência: {monthName} / {payroll?.year}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {payroll?.status !== 'PAID' && (
                            <ActionButton label="SALVAR ALTERAÇÕES" icon={Save} variant="secondary" onClick={handleSaveChanges} />
                        )}
                        <ActionButton label="EXCEL" icon={FileSpreadsheet} variant="secondary" onClick={handleSaveExcel} disabled={xlsLoading} />
                        <ActionButton label="IMPRIMIR FOLHA" icon={Printer} variant="secondary" onClick={() => handlePrint('SHEET')} />

                        {payroll?.status !== 'PAID' ? (
                            <ActionButton label="FINALIZAR E PAGAR TUDO" icon={Banknote} variant="primary" onClick={handleBulkPayment} />
                        ) : (
                            <ActionButton label="REABRIR FOLHA" icon={RotateCcw} variant="secondary" onClick={handleReopenPayroll} />
                        )}
                    </div>
                </div>

                {/* KPIs Row */}
                <div className="grid grid-cols-4 gap-6">
                    <KPIItem
                        label="Total Base Bruto"
                        value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(items.reduce((a, b) => a + b.baseSalary, 0))}
                        icon={TrendingUp}
                        trend={{ value: "Estimativa Bruta", isPositive: true }}
                    />
                    <KPIItem
                        label="Bônus e Subsídios"
                        value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(items.reduce((a, b) => a + b.bonus, 0))}
                        icon={TrendingUp}
                        color="#10b981"
                    />
                    <KPIItem
                        label="Retenções e Descontos"
                        value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(items.reduce((a, b) => a + b.deductions, 0))}
                        icon={TrendingDown}
                        color="#ef4444"
                    />
                    <KPIItem
                        label="Fechamento Líquido"
                        value={new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(items.reduce((a, b) => a + b.netSalary, 0))}
                        icon={Wallet}
                        color="#005FB8"
                        trend={{ value: "Total a Desembolsar", isPositive: true }}
                    />
                </div>

                {/* Table Section */}
                <div className="bg-white border border-[#C8D1D9] shadow-sm">
                    <div className="p-4 border-b border-slate-100 bg-[#fafbfc] flex items-center justify-between">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Localizar funcionário..."
                                className="pl-10 pr-4 py-2 bg-white border border-[#C8D1D9] text-[11px] font-bold uppercase tracking-tight w-[300px] outline-none focus:border-[#005FB8] transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-4 items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{filteredItems.length} Registros Encontrados</span>
                            <div className="w-px h-4 bg-slate-200" />
                            <button className="text-slate-400 hover:text-slate-900 transition-colors">
                                <Filter size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="erp-table">
                            <thead>
                                <tr>
                                    <th className="w-[50px]">#</th>
                                    <th>COLABORADOR</th>
                                    <th className="text-right">SALÁRIO BASE</th>
                                    <th className="text-right">BÔNUS (+)</th>
                                    <th className="text-right">DESCONTOS (-)</th>
                                    <th className="text-right">LÍQUIDO FINAL</th>
                                    <th className="text-center">ESTADO</th>
                                    <th className="text-center w-[150px]">AÇÕES</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredItems.map((item, idx) => (
                                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="text-slate-400 font-mono font-bold text-[10px]">{idx + 1}</td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{item.user.name}</span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase">{item.user.jobTitle || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="text-right font-mono font-bold text-slate-600">
                                            {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.baseSalary)}
                                        </td>
                                        <td className="text-right">
                                            <input
                                                type="number"
                                                disabled={payroll?.status === 'PAID'}
                                                className="w-24 text-right bg-emerald-50/30 border border-emerald-100 p-1 text-[11px] font-black text-emerald-600 outline-none focus:border-emerald-500 rounded-sm"
                                                value={item.bonus}
                                                onChange={e => handleUpdateItem(idx, 'bonus', e.target.value)}
                                            />
                                        </td>
                                        <td className="text-right">
                                            <input
                                                type="number"
                                                disabled={payroll?.status === 'PAID'}
                                                className="w-24 text-right bg-rose-50/30 border border-rose-100 p-1 text-[11px] font-black text-rose-600 outline-none focus:border-rose-500 rounded-sm"
                                                value={item.deductions}
                                                onChange={e => handleUpdateItem(idx, 'deductions', e.target.value)}
                                            />
                                        </td>
                                        <td className="text-right">
                                            <span className="text-[12px] font-black text-slate-900 bg-slate-100 px-2 py-1 rounded-sm">
                                                {new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(item.netSalary)}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <StatusBadge status={item.status || 'PENDING'} />
                                        </td>
                                        <td className="text-center">
                                            <div className="flex justify-center gap-1">
                                                {item.status !== 'PAID' ? (
                                                    <button
                                                        onClick={() => handleOpenPayment([item], 'INDIVIDUAL')}
                                                        className="px-2 py-1 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-sm rounded-sm"
                                                    >
                                                        Pagar
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handlePrint('INDIVIDUAL', item)}
                                                        className="px-2 py-1 bg-slate-100 text-slate-600 border border-[#C8D1D9] text-[9px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-sm rounded-sm flex items-center gap-1"
                                                    >
                                                        <Printer size={12} /> Recibo
                                                    </button>
                                                )}
                                                <button className="p-1 text-slate-400 hover:text-slate-900 transition-colors">
                                                    <MoreHorizontal size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            {/* Modals Implementation with Premium v2 Style */}
            {paymentModal?.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
                    <div className="relative w-full max-w-md bg-white border border-[#C8D1D9] shadow-2xl p-8 animate-in slide-in-from-bottom-4 duration-300">
                        <SectionHeader title="Processar Pagamento" icon={Banknote} />
                        <div className="mt-6 flex flex-col gap-6">
                            <div className="p-4 bg-slate-50 border border-[#C8D1D9] shadow-inner">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 text-center">Valor Total Operacional</div>
                                <div className="text-3xl font-black text-slate-900 tracking-tighter text-center">
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(paymentModal.total)}
                                </div>
                            </div>

                            <FormField label="Forma de Pagamento">
                                <ERPSelect
                                    value={paymentMethodForPayroll}
                                    onChange={e => setPaymentMethodForPayroll(e.target.value)}
                                >
                                    <option value="CASH">Dinheiro em Caixa Físico</option>
                                    <option value="TRANSFER">Transferência Bancária (TED/Multicaixa)</option>
                                    <option value="CHECK">Cheque Empresarial</option>
                                </ERPSelect>
                            </FormField>

                            <div className="flex gap-3 mt-4">
                                <button
                                    onClick={() => setPaymentModal(null)}
                                    className="flex-1 py-3 border-2 border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:border-slate-300 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleConfirmPayment}
                                    className="flex-1 py-3 bg-[#005FB8] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#004A90] transition-all shadow-lg shadow-blue-900/20"
                                >
                                    Confirmar Desembolso
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Container Rendering (Invisible Screen) */}
            <div id="printable-root" className="print-only">
                {printMode === 'SHEET' ? (
                    <div className="p-8">
                        <div className="text-center mb-10 border-b-2 border-black pb-6">
                            <h1 className="text-2xl font-black uppercase">{settings?.companyName || 'NOME DA EMPRESA'}</h1>
                            <p className="text-[10px] font-bold uppercase tracking-widest">Relatório de Folha de Salários - Fechamento Operacional</p>
                            <p className="text-[10px] uppercase">{monthName} / {payroll?.year}</p>
                        </div>
                        <table className="w-full border-collapse border border-black text-[10px]">
                            <thead>
                                <tr className="bg-slate-100">
                                    <th className="border border-black p-2 text-left">NOME DO COLABORADOR</th>
                                    <th className="border border-black p-2 text-left">CARGO</th>
                                    <th className="border border-black p-2 text-right">BRUTO</th>
                                    <th className="border border-black p-2 text-right">DESCONTOS</th>
                                    <th className="border border-black p-2 text-right">LÍQUIDO A RECEBER</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(it => (
                                    <tr key={it.id}>
                                        <td className="border border-black p-2">{it.user.name.toUpperCase()}</td>
                                        <td className="border border-black p-2">{it.user.jobTitle?.toUpperCase() || '-'}</td>
                                        <td className="border border-black p-2 text-right">{new Intl.NumberFormat('pt-AO').format(it.baseSalary)}</td>
                                        <td className="border border-black p-2 text-right">{new Intl.NumberFormat('pt-AO').format(it.deductions)}</td>
                                        <td className="border border-black p-2 text-right font-bold">{new Intl.NumberFormat('pt-AO').format(it.netSalary)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="font-bold bg-slate-50">
                                    <td colSpan={4} className="border border-black p-2 text-right">TOTAL GERAL DO DESEMBOLSO:</td>
                                    <td className="border border-black p-2 text-right bg-slate-100">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(items.reduce((a, b) => a + b.netSalary, 0))}</td>
                                </tr>
                            </tfoot>
                        </table>
                        <div className="mt-20 flex justify-between px-20 text-[9px] uppercase font-bold">
                            <div className="border-t border-black w-[40%] text-center pt-2">Administração Financeira</div>
                            <div className="border-t border-black w-[40%] text-center pt-2">Visto de Auditoria</div>
                        </div>
                    </div>
                ) : selectedItem && (
                    <div className="p-8">
                        <PayslipTemplate
                            item={selectedItem}
                            copyType="CÓPIA ORIGINAL - PROCESSAMENTO DIGITAL"
                            settings={settings}
                            monthName={monthName}
                            year={payroll?.year || 0}
                        />
                        <div className="my-12 border-b border-dashed border-gray-400" />
                        <PayslipTemplate
                            item={selectedItem}
                            copyType="CÓPIA DO COLABORADOR"
                            settings={settings}
                            monthName={monthName}
                            year={payroll?.year || 0}
                        />
                    </div>
                )}
            </div>

        </div>
    );
}
