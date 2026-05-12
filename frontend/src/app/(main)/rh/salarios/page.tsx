'use client';

import { useState, useEffect } from 'react';
import {
    Calendar, FileText, PlayCircle,
    Banknote, Sparkles, ChevronRight, RefreshCw, Trash2,
    Briefcase, ArrowRight, X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    StatusBadge,
    ERPInput,
    ERPSelect
} from '@/components/ui/ERPPageWrapper';

export default function PayrollsPage() {
    const router = useRouter();
    const [employees, setEmployees] = useState<any[]>([]);
    const [adjustments, setAdjustments] = useState<Record<string, { bonus: number; deductions: number }>>({});
    const [showModal, setShowModal] = useState(false);
    const [manualMonth, setManualMonth] = useState(new Date().getMonth() + 1);
    const [manualYear, setManualYear] = useState(new Date().getFullYear());
    const [payrolls, setPayrolls] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [modalStep, setModalStep] = useState(1);

    useEffect(() => {
        fetchPayrolls();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await fetch('/api/hr/employees');
            if (res.ok) {
                const data = await res.json();
                const approved = data.filter((e: any) => e.status === 'APPROVED');
                setEmployees(approved);

                const initialAdj: any = {};
                approved.forEach((e: any) => {
                    let autoDeduction = 0;
                    if (e.loans) {
                        e.loans.forEach((loan: any) => {
                            const balance = loan.total - loan.paidAmount;
                            if (balance > 0) {
                                let toDeduct = loan.monthlyPayment > 0 ? loan.monthlyPayment : 0;
                                if (toDeduct > balance) toDeduct = balance;
                                autoDeduction += toDeduct;
                            }
                        });
                    }
                    initialAdj[e.id] = { bonus: 0, deductions: autoDeduction };
                });
                setAdjustments(initialAdj);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchPayrolls = async (skipAutoProcess = false) => {
        try {
            const res = await fetch('/api/hr/payrolls');
            if (res.ok) {
                const data = await res.json();
                setPayrolls(data);
                if (!skipAutoProcess) checkAutoProcess(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const checkAutoProcess = async (existingPayrolls: any[]) => {
        const date = new Date();
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();

        if (day >= 5) {
            const exists = existingPayrolls.find((p: any) => p.month === month && p.year === year);
            if (!exists) {
                toast.info('Iniciando processamento automático de salários...');
                await createPayroll(month, year, [], true);
            }
        }
    };

    const createPayroll = async (month: number, year: number, adjArray: any[] = [], isAuto = false) => {
        try {
            const res = await fetch('/api/hr/payrolls', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ month, year, adjustments: adjArray })
            });

            if (res.ok) {
                const data = await res.json();
                if (isAuto) {
                    toast.success('Folha processada automaticamente pelo sistema.');
                    setPayrolls(prev => [data, ...prev]);
                } else {
                    toast.success('Folha gerada com sucesso');
                    router.push(`/rh/salarios/${data.id}`);
                }
            } else {
                const err = await res.json();
                toast.error(err.error || 'Erro ao gerar folha');
            }
        } catch (error) {
            toast.error('Erro de conexão ao processar folha');
        }
    };

    const handleDeletePayroll = async (payrollId: string, monthName: string) => {
        if (!window.confirm(`Tem certeza que deseja apagar a folha de ${monthName}?`)) return;

        try {
            const res = await fetch(`/api/hr/payrolls/${payrollId}`, { method: 'DELETE' });
            if (res.ok) {
                setPayrolls(prev => prev.filter(p => p.id !== payrollId));
                toast.success('Folha apagada com sucesso.');
            }
        } catch (error) {
            toast.error('Erro ao apagar folha');
        }
    };

    const handleSync = async () => {
        const openPayroll = payrolls.find(p => p.status === 'DRAFT');
        if (!openPayroll) {
            toast.error('Nenhuma folha aberta para sincronizar.');
            return;
        }

        setIsSyncing(true);
        try {
            const res = await fetch('/api/hr/payrolls/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payrollId: openPayroll.id })
            });
            if (res.ok) {
                const data = await res.json();
                toast.success(`${data.count} funcionário(s) adicionado(s)!`);
                fetchPayrolls();
            }
        } catch (error) {
            toast.error('Erro de conexão.');
        } finally {
            setIsSyncing(false);
        }
    };

    const handleManualProcess = async () => {
        setIsSyncing(true);
        await fetchEmployees();
        setIsSyncing(false);
        setModalStep(1);
        setShowModal(true);
    };

    const updateAdjustment = (userId: string, field: 'bonus' | 'deductions', value: string) => {
        setAdjustments(prev => ({
            ...prev,
            [userId]: { ...prev[userId], [field]: parseFloat(value) || 0 }
        }));
    };

    const getMonthName = (m: number) => {
        const d = new Date();
        d.setMonth(m - 1);
        return d.toLocaleString('pt-AO', { month: 'long' });
    };

    const formatCurrencyAO = (val: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={Banknote}
                title="Processamento de Folha Salarial"
                subtitle="Gestão integral de vencimentos, bónus e retenções legais"
                breadcrumb={['SISTEMA', 'RH', 'SALÁRIOS']}
                onRefresh={fetchPayrolls}
                loading={loading}
                rightContent={
                    <div className="flex items-center gap-3">
                        <div className="text-right border-r border-slate-200 pr-3">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Próximo Ciclo</p>
                            <p className="text-[10px] font-black text-emerald-600 uppercase flex items-center gap-1 mt-1">
                                <Sparkles size={10} /> Auto: Dia 05
                            </p>
                        </div>
                        <ActionButton
                            icon={PlayCircle}
                            label="Processar Agora"
                            variant="primary"
                            onClick={handleManualProcess}
                            disabled={isSyncing}
                        />
                    </div>
                }
            />

            {/* Resumo Financeiro RH */}
            <div className="flex bg-white border-b border-[#C8D1D9] divide-x divide-[#C8D1D9]">
                <KPIItem
                    label="Total Net (Ano)"
                    value={formatCurrencyAO(payrolls.filter(p => p.year === 2026 && p.status === 'PAID').reduce((acc, curr) => acc + (curr.totalNet || 0), 0))}
                    subLabel="Acumulado pago em 2026"
                    highlight
                />
                <KPIItem
                    label="Último Mês"
                    value={payrolls.length > 0 ? getMonthName(payrolls[0].month) : '-'}
                    subLabel={payrolls.length > 0 && payrolls[0].status === 'PAID' ? 'Finalizado' : 'Processamento Pendente'}
                    trend={payrolls.length > 0 && payrolls[0].status === 'PAID' ? 'up' : 'neutral'}
                    trendValue={payrolls.length > 0 ? payrolls[0].year.toString() : ''}
                />
                <KPIItem
                    label="Colaboradores em Folha"
                    value={payrolls.length > 0 ? (payrolls[0].items?.length || 0) : 0}
                    subLabel="Referente ao ciclo actual"
                />
                <KPIItem
                    label="Estado de Sincronia"
                    value="OK"
                    subLabel="Base de dados íntegra"
                />
            </div>

            <FilterBar
                searchPlaceholder="PESQUISAR CICLO OU ANO..."
                totalRecords={payrolls.length}
            >
                <ActionButton
                    icon={RefreshCw}
                    label="Sincronizar Funcionários"
                    onClick={handleSync}
                    disabled={isSyncing}
                    title="Adiciona funcionários faltantes à folha aberta"
                />
                <ActionButton icon={FileText} label="Relatório Anual" />
            </FilterBar>

            <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                <div className="bg-white border border-[#C8D1D9] shadow-sm">
                    <table className="erp-table">
                        <thead>
                            <tr>
                                <th>MÊS DE REFERÊNCIA</th>
                                <th>ANO FISCAL</th>
                                <th>TOTAL LÍQUIDO</th>
                                <th className="text-center">QUANTIDADE</th>
                                <th className="text-center">ESTADO</th>
                                <th className="text-right">ACÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} className="h-32 text-center text-[10px] font-black uppercase text-slate-400">Carregando histórico...</td></tr>
                            ) : payrolls.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center text-slate-300 gap-3">
                                            <FileText size={48} strokeWidth={1} />
                                            <p className="text-[10px] font-black uppercase">Nenhum registo localizado</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                payrolls.map((pay) => (
                                    <tr key={pay.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-100 flex items-center justify-center border border-[#C8D1D9] text-[#005FB8]">
                                                    <Calendar size={14} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">{getMonthName(pay.month)}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Ciclo de Pagamento</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="font-mono text-[10px] font-bold text-slate-600">{pay.year}</td>
                                        <td className="font-mono text-[10px] font-black text-emerald-700">
                                            {formatCurrencyAO(pay.totalNet || 0)}
                                        </td>
                                        <td className="text-center">
                                            <span className="text-[10px] font-black text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5">
                                                {pay.items?.length || 0} FUNC.
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <StatusBadge
                                                status={pay.status === 'PAID' ? 'success' : 'warning'}
                                                label={pay.status === 'PAID' ? 'Pago' : 'Pendente'}
                                            />
                                        </td>
                                        <td className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleDeletePayroll(pay.id, getMonthName(pay.month))}
                                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => router.push(`/rh/salarios/${pay.id}`)}
                                                    className="px-3 py-1.5 bg-[#f8fafc] border border-[#C8D1D9] text-[9px] font-black uppercase text-slate-600 hover:bg-white hover:text-[#005FB8] transition-all flex items-center gap-1.5"
                                                >
                                                    Gerenciar <ArrowRight size={12} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Processamento Premium */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className={`bg-white border border-[#C8D1D9] shadow-2xl flex flex-col transition-all duration-300 ${modalStep === 1 ? 'w-[450px]' : 'w-[900px]'}`}>
                        {/* Modal Header */}
                        <div className="bg-[#003366] p-4 flex items-center justify-between text-white shrink-0">
                            <div className="flex items-center gap-3">
                                <Sparkles size={18} className="text-blue-300" />
                                <div>
                                    <h2 className="text-[12px] font-black uppercase tracking-tighter leading-none">
                                        {modalStep === 1 ? 'Iniciar Novo Ciclo' : `Ajustes: ${getMonthName(manualMonth)} / ${manualYear}`}
                                    </h2>
                                    <p className="text-[9px] font-bold text-blue-200 mt-1 uppercase">Processamento Manual de Folha</p>
                                </div>
                            </div>
                            <button onClick={() => setShowModal(false)} className="hover:bg-white/10 p-1">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-auto custom-scrollbar flex-1 max-h-[70vh]">
                            {modalStep === 1 ? (
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Mês de Referência</label>
                                        <ERPSelect value={manualMonth} onChange={(e) => setManualMonth(parseInt(e.target.value))}>
                                            {[...Array(12)].map((_, i) => (
                                                <option key={i} value={i + 1}>
                                                    {new Date(0, i).toLocaleString('pt-AO', { month: 'long' }).toUpperCase()}
                                                </option>
                                            ))}
                                        </ERPSelect>
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Ano Fiscal</label>
                                        <ERPInput type="number" value={manualYear} onChange={(e) => setManualYear(parseInt(e.target.value))} mono />
                                    </div>
                                    <div className="bg-blue-50 border border-blue-100 p-4 flex gap-3">
                                        <Briefcase className="text-blue-600 shrink-0" size={16} />
                                        <p className="text-[10px] text-blue-800 font-medium leading-relaxed">
                                            O sistema irá buscar todos os colaboradores com contrato <strong>ACTIVO</strong> para este período. Bónus e descontos de empréstimos podem ser ajustados no próximo passo.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <table className="erp-table">
                                    <thead>
                                        <tr>
                                            <th>FUNCIONÁRIO</th>
                                            <th className="text-right">BÓNUS (Kz)</th>
                                            <th className="text-right">DESCONTOS (Kz)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {employees.map(emp => (
                                            <tr key={emp.id}>
                                                <td>
                                                    <p className="text-[10px] font-black text-slate-800 uppercase">{emp.name}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">{emp.jobTitle}</p>
                                                </td>
                                                <td>
                                                    <ERPInput
                                                        className="text-right text-emerald-700 bg-emerald-50/50"
                                                        type="number"
                                                        placeholder="0"
                                                        value={adjustments[emp.id]?.bonus || ''}
                                                        onChange={e => updateAdjustment(emp.id, 'bonus', e.target.value)}
                                                        mono
                                                    />
                                                </td>
                                                <td>
                                                    <ERPInput
                                                        className="text-right text-red-700 bg-red-50/50"
                                                        type="number"
                                                        placeholder="0"
                                                        value={adjustments[emp.id]?.deductions || ''}
                                                        onChange={e => updateAdjustment(emp.id, 'deductions', e.target.value)}
                                                        mono
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 bg-slate-50 border-t border-[#C8D1D9] flex justify-end gap-3 shrink-0">
                            <ActionButton label="Cancelar" onClick={() => setShowModal(false)} />
                            {modalStep === 1 ? (
                                <ActionButton
                                    icon={ChevronRight}
                                    label="Próximo: Ajustes"
                                    variant="primary"
                                    onClick={() => setModalStep(2)}
                                />
                            ) : (
                                <ActionButton
                                    icon={PlayCircle}
                                    label="Gerar Folha Agora"
                                    variant="primary"
                                    onClick={() => {
                                        const adjArray = Object.entries(adjustments).map(([userId, val]) => ({ userId, ...val }));
                                        createPayroll(manualMonth, manualYear, adjArray);
                                        setShowModal(false);
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

