'use client';

import { useState, useEffect } from 'react';
import {
    Calendar, CheckCircle2, XCircle, Clock, Plus,
    Search, User, FileText, ArrowLeft, RefreshCw,
    Filter, Download, MoreHorizontal, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    StatusBadge,
    SectionHeader,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';

export default function AbsencesPage() {
    const [absences, setAbsences] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        userId: '',
        type: 'VACATION',
        startDate: '',
        endDate: '',
        reason: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [absRes, usersRes] = await Promise.all([
                fetch('/api/hr/absences'),
                fetch('/api/admin/users')
            ]);

            if (absRes.ok) setAbsences(await absRes.json());
            if (usersRes.ok) setUsers(await usersRes.json());

        } catch (error) {
            console.error(error);
            toast.error('Erro ao sincronizar dados');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const toastId = toast.loading('Processando registro...');
        try {
            const res = await fetch('/api/hr/absences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success('Solicitação registrada com sucesso!', { id: toastId });
                setShowModal(false);
                fetchData();
                setFormData({ userId: '', type: 'VACATION', startDate: '', endDate: '', reason: '' });
            } else {
                toast.error('Erro ao salvar ausência', { id: toastId });
            }
        } catch (error) {
            toast.error('Erro de conexão com o servidor', { id: toastId });
        }
    };

    const getTypeDetails = (type: string) => {
        switch (type) {
            case 'VACATION': return { label: 'FÉRIAS', status: 'success' as const, icon: Calendar };
            case 'SICK_LEAVE': return { label: 'BAIXA MÉDICA', status: 'error' as const, icon: AlertCircle };
            case 'UNJUSTIFIED': return { label: 'INJUSTIFICADA', status: 'error' as const, icon: XCircle };
            default: return { label: 'OUTRO', status: 'warning' as const, icon: FileText };
        }
    };

    const filteredAbsences = absences.filter(abs =>
        abs.user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Stats for KPIs
    const onVacation = absences.filter(a => a.type === 'VACATION').length;
    const sickLeaves = absences.filter(a => a.type === 'SICK_LEAVE').length;

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                {/* Header */}
                <ContextHeader
                    title="Controle de Férias e Ausências"
                    subtitle="Gestão centralizada de folgas, baixas médicas e períodos de descanso"
                    action={
                        <div className="flex gap-2">
                            <ActionButton label="Exportar Relatório" icon={Download} variant="secondary" />
                            <ActionButton label="Nova Ausência" icon={Plus} variant="primary" onClick={() => setShowModal(true)} />
                        </div>
                    }
                />

                {/* Dashboard Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <KPIItem label="Em Férias Hoje" value={onVacation.toString()} icon={Calendar} trendValue="Consolidado" trendType="up" />
                    <KPIItem label="Baixas Ativas" value={sickLeaves.toString()} icon={AlertCircle} trendValue="Saúde ocupacional" trendType="down" />
                    <KPIItem label="Faltas do Mês" value="12" icon={XCircle} trendValue="+5% vs anterior" trendType="down" />
                    <KPIItem label="Pendentes de Aprovação" value="3" icon={Clock} trendValue="RH Analysis" trendType="neutral" />
                </div>

                {/* Filters & Actions */}
                <FilterBar
                    onSearch={setSearchTerm}
                    placeholder="Filtrar por nome do colaborador..."
                    actions={
                        <div className="flex gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 items-center border-l border-slate-200 pl-4 h-full">
                            <Filter size={14} className="mr-2" />
                            <span>Filtros Rápidos:</span>
                            <button className="hover:text-[#005FB8]">Este Mês</button>
                            <button className="hover:text-[#005FB8]">Aprovados</button>
                        </div>
                    }
                />

                {/* Main Table Content */}
                <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                    <SectionHeader title="Histórico de Registros" subtitle="Lista completa de ausências processadas e pendentes" />

                    <div className="overflow-x-auto">
                        <table className="erp-table">
                            <thead>
                                <tr>
                                    <th>CÓDIGO / COLABORADOR</th>
                                    <th>TIPO DE AUSÊNCIA</th>
                                    <th>PERÍODO (INÍCIO - FIM)</th>
                                    <th>DURAÇÃO</th>
                                    <th>MOTIVO / JUSTIFICAÇÃO</th>
                                    <th>ESTADO RH</th>
                                    <th className="text-right">AÇÕES</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan={7} className="h-12 bg-slate-50/50"></td>
                                        </tr>
                                    ))
                                ) : filteredAbsences.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-20 text-slate-400 font-bold uppercase tracking-widest bg-slate-50/30">
                                            Nenhum registro de ausência localizado
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAbsences.map(abs => {
                                        const details = getTypeDetails(abs.type);
                                        const diffDays = Math.ceil((new Date(abs.endDate).getTime() - new Date(abs.startDate).getTime()) / (1000 * 60 * 60 * 24));

                                        return (
                                            <tr key={abs.id}>
                                                <td>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-black text-[#005FB8] uppercase tracking-tighter">ID: {abs.user.id.substring(0, 8)}</span>
                                                        <span className="font-bold text-slate-900 uppercase tracking-tight truncate">{abs.user.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <details.icon size={14} className={details.status === 'success' ? 'text-emerald-500' : 'text-rose-500'} />
                                                        <span className="text-[10px] font-black text-slate-600 tracking-widest">{details.label}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="flex flex-col font-mono text-[10px]">
                                                        <span className="text-slate-900 font-bold">{new Date(abs.startDate).toLocaleDateString()}</span>
                                                        <span className="text-slate-400">até {new Date(abs.endDate).toLocaleDateString()}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[10px] font-black text-slate-700">
                                                        {diffDays} DIAS
                                                    </span>
                                                </td>
                                                <td>
                                                    <p className="text-[10px] text-slate-500 max-w-[200px] truncate italic" title={abs.reason}>
                                                        {abs.reason || 'Sem descrição detalhada'}
                                                    </p>
                                                </td>
                                                <td>
                                                    <StatusBadge status="success" label="APROVADO" />
                                                </td>
                                                <td className="text-right px-4">
                                                    <button className="p-2 hover:bg-slate-100 text-slate-400 hover:text-[#005FB8] transition-all">
                                                        <MoreHorizontal size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            {/* MODAL: Registro de Ausência */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white border border-[#C8D1D9] shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-200">
                        <SectionHeader
                            title="Novo Registro de Ausência"
                            subtitle="Preencha os dados abaixo para submeter a solicitação de folga ou justificativa"
                        />

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <FormField label="Colaborador" required>
                                <ERPSelect
                                    value={formData.userId}
                                    onChange={e => setFormData({ ...formData, userId: e.target.value })}
                                    required
                                >
                                    <option value="">Selecione o funcionário...</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>{u.name.toUpperCase()}</option>
                                    ))}
                                </ERPSelect>
                            </FormField>

                            <FormField label="Tipo de Registro" required>
                                <ERPSelect
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="VACATION">FÉRIAS REGULAMENTARES</option>
                                    <option value="SICK_LEAVE">BAIXA MÉDICA / SAÚDE</option>
                                    <option value="UNJUSTIFIED">FALTA INJUSTIFICADA</option>
                                    <option value="OTHER">OUTROS / LICENÇA ESPECIAL</option>
                                </ERPSelect>
                            </FormField>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Data de Início" required>
                                    <ERPInput
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </FormField>
                                <FormField label="Data de Término" required>
                                    <ERPInput
                                        type="date"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </FormField>
                            </div>

                            <FormField label="Motivo e Observações Detalhadas">
                                <ERPTextarea
                                    placeholder="Descreva o motivo da ausência..."
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    className="min-h-[120px]"
                                />
                            </FormField>

                            <div className="flex gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-[#C8D1D9] text-[10px] font-black uppercase text-slate-500 hover:bg-slate-50 transition-colors"
                                >
                                    CANCELAR
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#005FB8] text-[10px] font-black uppercase text-white hover:bg-[#004a8f] transition-all shadow-md"
                                >
                                    SALVAR REGISTRO
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
