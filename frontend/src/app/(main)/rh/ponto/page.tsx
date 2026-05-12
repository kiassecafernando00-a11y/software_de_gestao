'use client';

import { useState, useEffect } from 'react';
import {
    Clock, LogIn, LogOut, Calendar, CheckCircle2, X,
    AlertCircle, Users, TrendingUp, QrCode, Camera,
    Filter, Upload, FileText, Globe, Download,
    FileDown, Trash2, FileSpreadsheet, Loader2,
    ChevronRight, Search, FileUp, List, Plus, Send
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    StatusBadge,
    SectionHeader,
    ModuleCard,
    ERPInput,
    ERPSelect,
    ERPTextarea,
    FormField
} from '@/components/ui/ERPPageWrapper';

export default function PontoPage() {
    const { data: session } = useSession();
    const isAdmin = (session?.user as any)?.role === 'ADMIN' || (session?.user as any)?.role === 'MANAGER';

    const [loading, setLoading] = useState(true);
    const [timeEntries, setTimeEntries] = useState<any[]>([]);
    const [absences, setAbsences] = useState<any[]>([]);
    const [currentEntry, setCurrentEntry] = useState<any>(null);
    const [stats, setStats] = useState({ totalHours: 0, overtime: 0, absences: 0, lateHours: 0 });
    const [companySettings, setCompanySettings] = useState<any>(null);
    const [xlsLoading, setXlsLoading] = useState(false);

    // Admin filters
    const [employees, setEmployees] = useState<any[]>([]);
    const [selectedEmployee, setSelectedEmployee] = useState<string>('');
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    // Form states
    const [showAbsenceForm, setShowAbsenceForm] = useState(false);
    const [absenceData, setAbsenceData] = useState({
        type: 'VACATION',
        startDate: '',
        endDate: '',
        reason: '',
        document: '' // URL of uploaded file
    });
    const [pin, setPin] = useState('');

    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchData();
        fetchEmployees();
        fetchSettings();

        // ⚡ ATUALIZAÇÃO SILENCIOSA: A cada 30 segundos
        const refreshInterval = setInterval(() => {
            fetchData().catch(err => {
                console.error('Erro ao atualizar dashboard:', err);
            });
        }, 30000); // 30 segundos - atualização silenciosa

        // 🕐 VERIFICAÇÃO DE FALTAS: A cada 10 minutos
        const absenceCheckInterval = setInterval(async () => {
            try {
                await fetch('/api/attendance/check-absences', { method: 'POST' });
                console.log('✅ Verificação de faltas executada');
            } catch (error) {
                console.error('❌ Erro ao verificar faltas:', error);
            }
        }, 600000); // 10 minutos

        return () => {
            clearInterval(refreshInterval);
            clearInterval(absenceCheckInterval);
        };
    }, [isAdmin]);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            if (res.ok) {
                const data = await res.json();
                setCompanySettings(data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await fetch('/api/hr/employees');
            if (res.ok) {
                const data = await res.json();
                setEmployees(data);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchData = async (userId = '', month = selectedMonth, year = selectedYear) => {
        try {
            setLoading(true);
            const query = new URLSearchParams({
                month: month.toString(),
                year: year.toString(),
                ...(userId && { userId })
            });

            const [pontoRes, absenceRes] = await Promise.all([
                fetch(`/api/hr/attendance?${query}`),
                fetch(`/api/hr/attendance/absence?${query}`)
            ]);

            if (pontoRes.ok && absenceRes.ok) {
                const pontoData = await pontoRes.json();
                const absenceDataRes = await absenceRes.json();

                setTimeEntries(pontoData.entries || []);
                setAbsences(absenceDataRes || []);
                setStats(pontoData.stats || { totalHours: 0, overtime: 0, absences: 0, lateHours: 0 });
                setCurrentEntry(pontoData.currentEntry);
            }
        } catch (error) {
            toast.error('Erro ao carregar dados');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/attendance/check-in', {
                method: 'POST'
            });

            if (res.ok) {
                toast.success('Entrada registrada com sucesso!');
                fetchData();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Erro ao registrar entrada');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/attendance/check-out', {
                method: 'POST'
            });

            if (res.ok) {
                toast.success('Saída registrada com sucesso!');
                fetchData();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Erro ao registrar saída');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/hr/attendance/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (res.ok) {
                toast.success('Status atualizado');
                fetchData();
            }
        } catch (error) {
            toast.error('Erro ao atualizar status');
        }
    };

    const handleApproveAbsence = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/hr/attendance/absence/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (res.ok) {
                toast.success('Solicitação atualizada');
                fetchData();
            }
        } catch (error) {
            toast.error('Erro ao atualizar solicitação');
        }
    };

    const handleSubmitAbsence = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/hr/attendance/absence', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...absenceData, pin })
            });

            if (res.ok) {
                toast.success('Solicitação enviada!');
                setShowAbsenceForm(false);
                setAbsenceData({ type: 'VACATION', startDate: '', endDate: '', reason: '', document: '' });
                setPin('');
                fetchData();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Erro ao enviar solicitação');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    const formatDuration = (hours: number) => {
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return `${h}h ${m}m`;
    };

    const handleClearHistory = async () => {
        if (!window.confirm('AVISO CRÍTICO: Deseja realmente apagar TODO o histórico de ponto deste mês? Esta ação não pode ser desfeita.')) return;

        try {
            const res = await fetch('/api/hr/attendance/clear', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ month: selectedMonth, year: selectedYear })
            });

            if (res.ok) {
                toast.success('Histórico limpo com sucesso.');
                fetchData();
            } else {
                toast.error('Erro ao limpar histórico.');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    const handleExport = () => {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Relatório de Assiduidade', 14, 22);
        doc.setFontSize(11);
        doc.text(`Período: ${selectedMonth + 1}/${selectedYear}`, 14, 30);

        const tableData = [...timeEntries, ...absences].map((e: any) => [
            e.user?.name || '-',
            new Date(e.date || e.startDate).toLocaleDateString('pt-AO'),
            e.checkIn ? new Date(e.checkIn).toLocaleTimeString('pt-AO') : 'Ausência',
            e.checkOut ? new Date(e.checkOut).toLocaleTimeString('pt-AO') : '-',
            e.totalHours ? e.totalHours.toFixed(1) + 'h' : '-',
            e.status
        ]);

        autoTable(doc, {
            head: [['Funcionário', 'Data', 'Entrada', 'Saída', 'Total', 'Status']],
            body: tableData,
            startY: 40,
        });

        doc.save(`ponto-${selectedMonth + 1}-${selectedYear}.pdf`);
    };

    const handleExportExcel = async () => {
        try {
            setXlsLoading(true);
            exportToExcel({
                filename: `ponto-${selectedMonth + 1}-${selectedYear}`,
                sheets: [{
                    name: 'Registos de Ponto',
                    data: timeEntries.map((e: any) => ({
                        'Funcionário': e.user?.name || '-',
                        'Data': new Date(e.date).toLocaleDateString('pt-AO'),
                        'Check-In': new Date(e.checkIn).toLocaleTimeString('pt-AO'),
                        'Check-Out': e.checkOut ? new Date(e.checkOut).toLocaleTimeString('pt-AO') : 'Não Registado',
                        'Total Horas': parseFloat((e.totalHours || 0).toFixed(2)),
                        'Horas Extras': parseFloat((e.overtime || 0).toFixed(2)),
                        'Status': e.status === 'APPROVED' ? 'Aprovado' : e.status === 'REJECTED' ? 'Rejeitado' : 'Pendente',
                    }))
                }]
            });
            toast.success('Excel guardado!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    return (
        <div className="flex flex-col gap-6 p-6 min-h-screen bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                title="Ponto & Assiduidade"
                subtitle="Controle de horário, assiduidade e solicitações de ausência"
                icon={Clock}
                breadcrumb={['Recursos Humanos', 'Controle de Ponto']}
            />

            {/* Admin specific cards for QR/Scanner */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ModuleCard
                        title="QR Codes"
                        subtitle="Gerar, baixar e imprimir QR Codes para funcionários"
                        icon={QrCode}
                        onClick={() => window.location.href = '/rh/ponto/funcionarios'}
                    />
                    <ModuleCard
                        title="Scanner QR"
                        subtitle="Registrar entrada e saída escaneando QR Code"
                        icon={Camera}
                        onClick={() => window.location.href = '/rh/ponto/scanner'}
                    />
                </div>
            )}

            {/* Action Buttons for the current user */}
            {session?.user && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ActionButton
                        label={loading ? 'Carregando...' : currentEntry ? 'Já Registrado' : 'Registrar Entrada'}
                        icon={LogIn}
                        variant="primary"
                        onClick={handleCheckIn}
                        disabled={loading || !!currentEntry}
                    />
                    <ActionButton
                        label={loading ? 'Carregando...' : !currentEntry ? 'Sem Check-in' : 'Registrar Saída'}
                        icon={LogOut}
                        variant="secondary"
                        onClick={handleCheckOut}
                        disabled={loading || !currentEntry}
                    />
                </div>
            )}

            {/* Stats Cards */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#C8D1D9] divide-x divide-[#C8D1D9]">
                    <KPIItem
                        label="Horas Trabalhadas"
                        value={formatDuration(stats.totalHours)}
                        subLabel="No período selecionado"
                        trend="neutral"
                    />
                    <KPIItem
                        label="Horas Extras"
                        value={formatDuration(stats.overtime)}
                        subLabel="Acumulado mensal"
                        trend="up"
                        trendValue="Normal"
                    />
                    <KPIItem
                        label="Atrasos"
                        value={formatDuration(stats.lateHours)}
                        subLabel="Tempo em débito"
                        trend="down"
                        trendValue="Crítico"
                    />
                    <KPIItem
                        label="Ausências"
                        value={absences.filter(a => a.status === 'APPROVED').length.toString()}
                        subLabel="Faltas justificadas"
                        trend="neutral"
                    />
                </div>
            )}

            {/* Histórico de Ponto */}
            {isAdmin && (
                <div className="flex flex-col bg-white border border-[#C8D1D9] shadow-sm overflow-hidden">
                    <FilterBar
                        onSearchChange={() => { }}
                        searchPlaceholder="Pesquisar registro..."
                        leftContent={
                            <div className="flex items-center gap-2">
                                <ERPSelect
                                    value={selectedMonth.toString()}
                                    onChange={(e) => {
                                        const month = parseInt(e.target.value);
                                        setSelectedMonth(month);
                                        fetchData(selectedEmployee, month, selectedYear);
                                    }}
                                >
                                    {Array.from({ length: 12 }, (_, i) => (
                                        <option key={i} value={i.toString()}>
                                            {new Date(0, i).toLocaleString('pt-AO', { month: 'long' })}
                                        </option>
                                    ))}
                                </ERPSelect>
                                <ERPSelect
                                    value={selectedYear.toString()}
                                    onChange={(e) => {
                                        const year = parseInt(e.target.value);
                                        setSelectedYear(year);
                                        fetchData(selectedEmployee, selectedMonth, year);
                                    }}
                                >
                                    {[2024, 2025, 2026, 2027].map(y => (
                                        <option key={y} value={y.toString()}>{y}</option>
                                    ))}
                                </ERPSelect>
                                <div className="h-4 w-[1px] bg-[#C8D1D9] mx-1" />
                                <ERPSelect
                                    value={selectedEmployee}
                                    onChange={(e) => {
                                        const userId = e.target.value;
                                        setSelectedEmployee(userId);
                                        fetchData(userId, selectedMonth, selectedYear);
                                    }}
                                >
                                    <option value="">Todos os Funcionários</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                                    ))}
                                </ERPSelect>
                            </div>
                        }
                    >
                        <div className="flex items-center gap-1">
                            <ActionButton
                                label="PDF"
                                icon={FileDown}
                                variant="secondary"
                                onClick={handleExport}
                            />
                            <ActionButton
                                label={xlsLoading ? "..." : "Excel"}
                                icon={FileSpreadsheet}
                                variant="secondary"
                                onClick={handleExportExcel}
                                disabled={xlsLoading}
                            />
                            <div className="h-4 w-[1px] bg-[#C8D1D9] mx-1" />
                            <ActionButton
                                label="Banco de Horas"
                                icon={TrendingUp}
                                variant="primary"
                                onClick={async () => {
                                    if (!window.confirm('Deseja processar o Banco de Horas? Isso irá converter cada 24h de atraso acumulado em 1 Falta Injustificada.')) return;
                                    try {
                                        const res = await fetch('/api/hr/attendance/process-hourly-balance', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ month: selectedMonth, year: selectedYear })
                                        });
                                        if (res.ok) {
                                            const data = await res.json();
                                            const generated = data.results.reduce((sum: number, r: any) => sum + (r.newAbsences || 0), 0);
                                            if (generated > 0) toast.success(`Banco de Horas processado! ${generated} novas faltas geradas.`);
                                            else toast.info('Nenhum funcionário atingiu 24h de débito.');
                                            fetchData();
                                        } else toast.error('Erro ao processar Banco de Horas.');
                                    } catch (e) { toast.error('Erro de conexão'); }
                                }}
                            />
                            <ActionButton
                                label="Gerar Faltas"
                                icon={AlertCircle}
                                variant="primary"
                                onClick={async () => {
                                    if (!window.confirm('Deseja processar as faltas para este mês? O sistema irá gerar "Falta Injustificada" para dias sem ponto.')) return;
                                    const dateStr = prompt('Digite a data para processar faltas (AAAA-MM-DD):', new Date().toISOString().split('T')[0]);
                                    if (!dateStr) return;
                                    try {
                                        const res = await fetch('/api/hr/attendance/process', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ date: dateStr })
                                        });
                                        if (res.ok) {
                                            const data = await res.json();
                                            toast.success(`Processamento concluído! ${data.createdCount} faltas geradas.`);
                                            fetchData();
                                        } else toast.error('Erro ao processar faltas.');
                                    } catch (e) { toast.error('Erro de conexão'); }
                                }}
                            />
                            <ActionButton
                                label="Limpar"
                                icon={Trash2}
                                variant="danger"
                                onClick={handleClearHistory}
                            />
                        </div>
                    </FilterBar>

                    <div className="overflow-x-auto">
                        <table className="erp-table">
                            <thead>
                                <tr>
                                    {isAdmin && <th>Funcionário</th>}
                                    <th>Data</th>
                                    <th className="text-center">Entrada</th>
                                    <th className="text-center">Saída</th>
                                    <th className="text-center">Total/Débitos</th>
                                    <th className="text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={isAdmin ? 6 : 5} className="text-center py-8">
                                            <Loader2 className="animate-spin mx-auto text-[#003366]" />
                                        </td>
                                    </tr>
                                ) : timeEntries.length === 0 && absences.length === 0 ? (
                                    <tr>
                                        <td colSpan={isAdmin ? 6 : 5} className="text-center py-8 text-gray-400">
                                            Nenhum registro encontrado.
                                        </td>
                                    </tr>
                                ) : (
                                    (() => {
                                        const combinedLogs = [
                                            ...timeEntries.map(e => ({ ...e, recordType: 'ATTENDANCE' })),
                                            ...absences.map(a => ({ ...a, recordType: 'ABSENCE', date: a.startDate }))
                                        ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                                        return combinedLogs.map((entry: any) => {
                                            const isAbsence = entry.recordType === 'ABSENCE';

                                            let statusLabel = entry.status;
                                            let statusVariant: 'success' | 'warning' | 'error' | 'info' | 'neutral' = "neutral";

                                            if (isAbsence) {
                                                statusLabel = entry.type === 'VACATION' ? 'Férias' :
                                                    entry.type === 'SICK_LEAVE' ? 'Licença' :
                                                        entry.type === 'PERSONAL' ? 'Pessoal' : 'Outro';
                                                statusVariant = "info";
                                            } else {
                                                statusVariant = entry.status === 'APPROVED' ? "success" :
                                                    entry.status === 'REJECTED' ? "error" : "warning";
                                                statusLabel = entry.status === 'APPROVED' ? 'Aprovado' :
                                                    entry.status === 'REJECTED' ? 'Rejeitado' : 'Pendente';
                                            }

                                            return (
                                                <tr key={`${entry.recordType}-${entry.id}`}>
                                                    {isAdmin && (
                                                        <td className="font-bold text-slate-800 uppercase text-[10px]">
                                                            {entry.user?.name || '-'}
                                                        </td>
                                                    )}
                                                    <td className="text-[10px] font-medium text-slate-600">
                                                        {new Date(entry.date).toLocaleDateString('pt-AO')}
                                                    </td>
                                                    <td className="text-center text-[10px] font-bold text-emerald-600">
                                                        {isAbsence ? '-' : new Date(entry.checkIn).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="text-center text-[10px] font-bold text-slate-600">
                                                        {isAbsence ? '-' : entry.checkOut ? new Date(entry.checkOut).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }) : (
                                                            <span className="text-amber-600 animate-pulse font-black">EM CURSO</span>
                                                        )}
                                                    </td>
                                                    <td className="text-center">
                                                        {!isAbsence && (
                                                            <div className="flex flex-col gap-0.5 items-center">
                                                                <span className="font-black text-slate-900 text-[10px]">{entry.totalHours ? `${entry.totalHours.toFixed(1)}h` : '-'}</span>
                                                                {entry.lateHours > 0 && <span className="text-[8px] font-black text-red-600 uppercase">Atraso: {formatDuration(entry.lateHours)}</span>}
                                                                {entry.overtime > 0 && <span className="text-[8px] font-black text-emerald-600 uppercase">Extra: {formatDuration(entry.overtime)}</span>}
                                                            </div>
                                                        )}
                                                        {isAbsence && '-'}
                                                    </td>
                                                    <td className="text-center">
                                                        <div className="flex flex-col gap-2 items-center justify-center">
                                                            <StatusBadge status={statusVariant} label={statusLabel} />
                                                            {isAdmin && !isAbsence && entry.status === 'PENDING' && entry.checkOut && (
                                                                <div className="flex gap-1">
                                                                    <button
                                                                        onClick={() => handleUpdateStatus(entry.id, 'APPROVED')}
                                                                        className="p-1 hover:bg-emerald-50 text-emerald-600 border border-emerald-100 transition-colors"
                                                                        title="Aprovar"
                                                                    >
                                                                        <CheckCircle2 size={12} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleUpdateStatus(entry.id, 'REJECTED')}
                                                                        className="p-1 hover:bg-red-50 text-red-600 border border-red-100 transition-colors"
                                                                        title="Rejeitar"
                                                                    >
                                                                        <X size={12} />
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        });
                                    })()
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Solicitações de Ausência */}
            <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden mb-8">
                <SectionHeader
                    title="Solicitações de Ausência"
                    subtitle="Gestão de afastamentos, férias e licenças"
                    rightContent={
                        <ActionButton
                            label={showAbsenceForm ? "Ocultar Formulário" : "Nova Solicitação"}
                            icon={showAbsenceForm ? X : Plus}
                            variant={showAbsenceForm ? "ghost" : "primary"}
                            onClick={() => setShowAbsenceForm(!showAbsenceForm)}
                        />
                    }
                />

                {showAbsenceForm && (
                    <form onSubmit={handleSubmitAbsence} className="p-6 bg-[#f8fafc] border-b border-[#C8D1D9] space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField label="Tipo de Ausência" required>
                                <ERPSelect
                                    value={absenceData.type}
                                    onChange={(e) => setAbsenceData({ ...absenceData, type: e.target.value })}
                                >
                                    <option value="VACATION">Férias</option>
                                    <option value="SICK_LEAVE">Licença Médica</option>
                                    <option value="PERSONAL">Pessoal</option>
                                    <option value="OTHER">Outro</option>
                                </ERPSelect>
                            </FormField>

                            <FormField label="Data Início" required>
                                <ERPInput
                                    type="date"
                                    value={absenceData.startDate}
                                    onChange={(e) => setAbsenceData({ ...absenceData, startDate: e.target.value })}
                                />
                            </FormField>

                            <FormField label="Data Fim" required>
                                <ERPInput
                                    type="date"
                                    value={absenceData.endDate}
                                    onChange={(e) => setAbsenceData({ ...absenceData, endDate: e.target.value })}
                                />
                            </FormField>
                        </div>

                        <FormField label="Justificativa / Motivo" required fullWidth>
                            <ERPTextarea
                                value={absenceData.reason}
                                onChange={(e) => setAbsenceData({ ...absenceData, reason: e.target.value })}
                                placeholder="Descreva o motivo da ausência de forma clara..."
                                rows={3}
                            />
                        </FormField>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                            {!session?.user && (
                                <FormField label="PIN de Segurança" required hint="PIN de 4-6 dígitos para validar sua identidade">
                                    <ERPInput
                                        type="password"
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value)}
                                        placeholder="••••••"
                                        maxLength={6}
                                        mono
                                    />
                                </FormField>
                            )}

                            <FormField label="Comprovante Digital (Opcional)" hint="PDF ou Imagem (Máx 5MB)">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            setUploading(true);
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            try {
                                                const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                if (res.ok) {
                                                    const data = await res.json();
                                                    setAbsenceData(prev => ({ ...prev, document: data.url }));
                                                    toast.success('Documento anexado!');
                                                } else toast.error('Falha no envio do arquivo');
                                            } catch (err) { toast.error('Erro de rede'); }
                                            finally { setUploading(false); }
                                        }}
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className={`flex items-center gap-2 h-8 px-3 border border-[#C8D1D9] text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${absenceData.document ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        <Upload size={12} />
                                        {uploading ? 'A enviar...' : absenceData.document ? 'Anexado' : 'Selecionar'}
                                    </label>
                                    {absenceData.document && (
                                        <ActionButton
                                            label="Ver"
                                            icon={FileText}
                                            variant="ghost"
                                            onClick={() => window.open(absenceData.document, '_blank')}
                                        />
                                    )}
                                </div>
                            </FormField>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-[#E2E8F0]">
                            <ActionButton
                                label="Submeter Solicitação"
                                icon={Send}
                                variant="primary"
                                onClick={() => {
                                    const form = document.querySelector('form');
                                    if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                                }}
                            />
                        </div>
                    </form>
                )}

                <div className="overflow-x-auto">
                    <table className="erp-table">
                        <thead>
                            <tr>
                                <th>Tipo</th>
                                <th>Período</th>
                                <th>Motivo</th>
                                <th className="text-center">Status</th>
                                <th className="text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {absences.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-gray-400">
                                        Nenhuma solicitação de ausência encontrada.
                                    </td>
                                </tr>
                            ) : (
                                absences.map(absence => (
                                    <tr key={absence.id}>
                                        <td className="font-black text-slate-800 text-[10px] uppercase">
                                            {absence.type === 'VACATION' ? 'Férias' :
                                                absence.type === 'SICK_LEAVE' ? 'Licença' :
                                                    absence.type === 'PERSONAL' ? 'Pessoal' : 'Outro'}
                                        </td>
                                        <td className="text-[10px] font-medium text-slate-600">
                                            {new Date(absence.startDate).toLocaleDateString('pt-AO')} → {new Date(absence.endDate).toLocaleDateString('pt-AO')}
                                        </td>
                                        <td className="max-w-[200px] truncate text-[10px] text-slate-500 italic">
                                            {absence.reason || '-'}
                                        </td>
                                        <td className="text-center">
                                            <StatusBadge
                                                status={absence.status === 'APPROVED' ? 'success' :
                                                    absence.status === 'REJECTED' ? 'error' : 'warning'}
                                                label={absence.status === 'APPROVED' ? 'Aprovado' :
                                                    absence.status === 'REJECTED' ? 'Rejeitado' : 'Pendente'}
                                            />
                                        </td>
                                        <td className="text-center">
                                            <div className="flex justify-center gap-1">
                                                {isAdmin && absence.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApproveAbsence(absence.id, 'APPROVED')}
                                                            className="p-1 hover:bg-emerald-50 text-emerald-600 border border-emerald-100 transition-colors"
                                                            title="Aprovar"
                                                        >
                                                            <CheckCircle2 size={13} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleApproveAbsence(absence.id, 'REJECTED')}
                                                            className="p-1 hover:bg-red-50 text-red-600 border border-red-100 transition-colors"
                                                            title="Rejeitar"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </>
                                                )}
                                                {!isAdmin && absence.status === 'PENDING' && (
                                                    <button
                                                        onClick={async () => {
                                                            if (!window.confirm('Deseja cancelar esta solicitação?')) return;
                                                            try {
                                                                const res = await fetch(`/api/hr/attendance/absence/${absence.id}`, { method: 'DELETE' });
                                                                if (res.ok) {
                                                                    toast.success('Solicitação cancelada.');
                                                                    fetchData();
                                                                } else toast.error('Erro ao cancelar.');
                                                            } catch (e) { toast.error('Erro de conexão'); }
                                                        }}
                                                        className="p-1 hover:bg-red-50 text-red-600 border border-red-100 transition-colors"
                                                        title="Remover"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                                {absence.document && (
                                                    <a href={absence.document} target="_blank" rel="noreferrer" title="Ver Documento" className="p-1 text-blue-600 hover:bg-blue-50 border border-blue-100 transition-colors">
                                                        <FileText size={13} />
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
