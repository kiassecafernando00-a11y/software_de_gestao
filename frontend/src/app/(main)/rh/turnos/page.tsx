'use client';

import { useState, useEffect } from 'react';
import {
    Timer, Plus, Trash2, Edit, Save, X, Clock,
    AlertCircle, ChevronLeft, RefreshCw, Calendar,
    Settings2, Info
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';

export default function WorkShiftsPage() {
    const [shifts, setShifts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        name: '',
        startTime: '',
        endTime: '',
        breakTime: 60 // minutes default
    });

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/hr/shifts');
            if (res.ok) {
                const data = await res.json();
                setShifts(data);
            }
        } catch (error) {
            console.error('Error fetching shifts:', error);
            toast.error('Erro ao sincronizar turnos');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const toastId = toast.loading('Salvando configuração de turno...');
        try {
            const res = await fetch('/api/hr/shifts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success('Turno operacional configurado!', { id: toastId });
                setFormData({ name: '', startTime: '', endTime: '', breakTime: 60 });
                setIsCreating(false);
                fetchShifts();
            } else {
                toast.error('Erro ao salvar turno', { id: toastId });
            }
        } catch (error) {
            toast.error('Erro de conexão com o servidor', { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                {/* Header Navigation & Actions */}
                <div className="flex justify-between items-center bg-white p-4 border border-[#C8D1D9] shadow-sm">
                    <div className="flex flex-col">
                        <Link href="/rh" className="flex items-center gap-2 group mb-1">
                            <ChevronLeft size={14} className="text-slate-400 group-hover:text-[#005FB8]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:text-[#005FB8]">Configurações de RH</span>
                        </Link>
                        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                            <Settings2 size={24} className="text-[#005FB8]" /> Definição de Turnos de Trabalho
                        </h1>
                    </div>

                    <div className="flex gap-2">
                        <ActionButton label="Sugestões AI" icon={Info} variant="ghost" />
                        <ActionButton label="Atualizar" icon={RefreshCw} variant="secondary" onClick={fetchShifts} />
                        <ActionButton label="Criar Novo Turno" icon={Plus} variant="primary" onClick={() => setIsCreating(true)} />
                    </div>
                </div>

                {/* Create Section (In-line high density form) */}
                {isCreating && (
                    <div className="bg-white border-2 border-[#005FB8]/20 shadow-xl animate-in slide-in-from-top-4 duration-300">
                        <SectionHeader
                            title="Nova Escala Operacional"
                            subtitle="Configure os horários de entrada, saída e intervalo"
                        />
                        <form onSubmit={handleCreate} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="md:col-span-2">
                                    <FormField label="Identificação do Turno" required>
                                        <ERPInput
                                            placeholder="Ex: Turno Diurno A - Administrativo"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Horário de Entrada" required>
                                    <ERPInput
                                        type="time"
                                        value={formData.startTime}
                                        onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                        required
                                    />
                                </FormField>
                                <FormField label="Horário de Saída" required>
                                    <ERPInput
                                        type="time"
                                        value={formData.endTime}
                                        onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                                        required
                                    />
                                </FormField>
                            </div>

                            <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <AlertCircle size={14} /> Defina horários compatíveis com a legislação vigente
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreating(false)}
                                        className="px-6 py-2 border border-[#C8D1D9] text-[10px] font-black uppercase text-slate-500 hover:bg-slate-50 transition-colors"
                                    >
                                        CANCELAR
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="px-6 py-2 bg-slate-900 text-[10px] font-black uppercase text-white hover:bg-black transition-all shadow-md disabled:opacity-50"
                                    >
                                        {isSaving ? 'SALVANDO...' : 'FINALIZAR CONFIGURAÇÃO'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                )}

                {/* Turnos List (Grid of High Density Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {loading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-32 bg-white border border-[#C8D1D9] animate-pulse" />
                        ))
                    ) : shifts.length === 0 ? (
                        <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white border border-[#C8D1D9] border-dashed text-slate-400">
                            Nenhum turno configurado para esta unidade.
                        </div>
                    ) : (
                        shifts.map(shift => (
                            <div key={shift.id} className="bg-white border border-[#C8D1D9] shadow-sm hover:shadow-md transition-all flex flex-col group relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-[#005FB8]/10 group-hover:bg-[#005FB8] transition-colors" />

                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-[#005FB8] uppercase tracking-[0.2em] mb-1">UNIDADE OPERACIONAL</span>
                                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight truncate max-w-[200px]">{shift.name}</h3>
                                        </div>
                                        <StatusBadge status="success" label="ATIVO" />
                                    </div>

                                    <div className="flex items-center gap-6 mt-6 py-4 border-t border-slate-50 bg-[#fafbfc]/50 px-3">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Início</span>
                                            <div className="flex items-center gap-1.5 font-bold text-slate-900 text-base tabular-nums">
                                                <Clock size={14} className="text-[#005FB8]" />
                                                {shift.startTime}
                                            </div>
                                        </div>

                                        <div className="w-px h-8 bg-slate-200" />

                                        <div className="flex flex-col gap-1">
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Término</span>
                                            <div className="flex items-center gap-1.5 font-bold text-slate-900 text-base tabular-nums">
                                                <Clock size={14} className="text-slate-400" />
                                                {shift.endTime}
                                            </div>
                                        </div>

                                        <div className="ml-auto flex flex-col items-end gap-1">
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Intervalo</span>
                                            <span className="text-[10px] font-black text-[#005FB8] bg-blue-50 px-2 py-0.5 rounded-sm">60 MIN</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto border-t border-slate-100 p-2 flex gap-2 bg-slate-50/30 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                                    <button className="flex-1 py-1.5 text-[10px] font-black uppercase text-slate-600 hover:text-white hover:bg-[#005FB8] transition-colors border border-transparent hover:border-[#005FB8]">
                                        Editar Escala
                                    </button>
                                    <button className="px-3 py-1.5 text-slate-400 hover:text-rose-600 transition-colors">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
}
