'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    StickyNote,
    Plus,
    Search,
    Edit3,
    Trash2,
    Download,
    FileText,
    X,
    Save,
    AlertTriangle,
    ArrowLeft,
    ChevronRight,
    Calendar,
    User,
    Clock,
    Filter,
    BookOpen,
    Info,
    CheckCircle2
} from 'lucide-react';
import {
    ContextHeader,
    FilterBar,
    KPIItem,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

interface Nota {
    id: number;
    title: string;
    content: string;
    date: string;
    author: string;
    status: 'Finalizado' | 'Em Rascunho' | 'Revisão';
}

export default function NotesPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [notas, setNotas] = useState<Nota[]>([
        { id: 1, title: 'Nota 1: Políticas Contabilísticas', content: 'A empresa adopta o método do custo histórico para valorização dos activos fixos tangíveis, conforme as directrizes do PGC.', date: '2026-02-15', author: 'Dr. Contabilista', status: 'Finalizado' },
        { id: 2, title: 'Nota 2: Activos Tangíveis', content: 'Os activos tangíveis são amortizados utilizando o método das quotas constantes durante a vida útil estimada de cada categoria.', date: '2026-02-18', author: 'Sérgio Santos', status: 'Em Rascunho' },
        { id: 3, title: 'Nota 3: Provisões & Contingências', content: 'As provisões são reconhecidas quando a empresa tem uma obrigação presente resultante de um evento passado e provável.', date: '2026-02-20', author: 'Dir. Financeira', status: 'Revisão' },
    ]);

    const [showModal, setShowModal] = useState(false);
    const [editingNota, setEditingNota] = useState<Nota | null>(null);
    const [formData, setFormData] = useState({ title: '', content: '', author: '', status: 'Em Rascunho' as Nota['status'] });

    const openCreate = () => {
        setEditingNota(null);
        setFormData({ title: '', content: '', author: '', status: 'Em Rascunho' });
        setShowModal(true);
    };

    const openEdit = (nota: Nota) => {
        setEditingNota(nota);
        setFormData({ title: nota.title, content: nota.content, author: nota.author, status: nota.status });
        setShowModal(true);
    };

    const handleSave = () => {
        if (!formData.title.trim() || !formData.author.trim()) return toast.error('Dados incompletos');
        setLoading(true);
        setTimeout(() => {
            if (editingNota) setNotas(prev => prev.map(n => n.id === editingNota.id ? { ...n, ...formData } : n));
            else setNotas(prev => [{ id: Date.now(), ...formData, date: new Date().toISOString().split('T')[0] }, ...prev]);
            setShowModal(false);
            setLoading(false);
            toast.success('Nota explicativa processada com sucesso!');
        }, 800);
    };

    const handleDelete = (id: number) => {
        setNotas(prev => prev.filter(n => n.id !== id));
        toast.success('Nota removida.');
    };

    const filtered = notas.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.author.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in outline-none">
            <ContextHeader
                icon={StickyNote}
                title="Notas Explicativas"
                subtitle="Detalhamento Analítico e Anexos às Demonstrações Financeiras"
                breadcrumb={['Contabilidade', 'Notas Explicativas']}
                onRefresh={() => { }}
                loading={loading}
            />

            {/* Notes Stats */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm">
                <KPIItem
                    label="Total de Notas"
                    value={notas.length.toString()}
                    icon={FileText}
                    highlight
                />
                <KPIItem
                    label="Em Rascunho"
                    value={notas.filter(n => n.status === 'Em Rascunho').length.toString()}
                    icon={Edit3}
                />
                <KPIItem
                    label="Em Revisão"
                    value={notas.filter(n => n.status === 'Revisão').length.toString()}
                    icon={Clock}
                />
                <KPIItem
                    label="Finalizadas"
                    value={notas.filter(n => n.status === 'Finalizado').length.toString()}
                    icon={CheckCircle2}
                    trend="up"
                />
            </div>

            <FilterBar>
                <div className="flex-1 max-w-md relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Procurar em notas explicativas..."
                        className="w-full bg-white border border-[#C8D1D9] pl-10 pr-4 py-2 text-[13px] font-bold text-slate-700 outline-none focus:border-[#003366] transition-colors"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <ActionButton
                        icon={Plus}
                        label="Nova Nota"
                        variant="primary"
                        onClick={openCreate}
                    />
                    <ActionButton
                        icon={Download}
                        label="Exportar PDF"
                        variant="secondary"
                        onClick={() => { }}
                    />
                </div>
            </FilterBar>

            <div className="flex-1 overflow-auto p-8 custom-scrollbar bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtered.map((nota) => (
                        <div key={nota.id} className="group relative bg-slate-50 border border-[#C8D1D9] hover:border-[#003366] transition-all p-6 flex flex-col gap-4 shadow-sm hover:shadow-md">
                            <div className="flex justify-between items-start">
                                <div className="p-2 bg-slate-200 text-slate-600 transition-colors group-hover:bg-[#003366] group-hover:text-white">
                                    <FileText size={20} />
                                </div>
                                <StatusBadge
                                    status={nota.status === 'Finalizado' ? 'success' : nota.status === 'Revisão' ? 'info' : 'warning'}
                                    label={nota.status.toUpperCase()}
                                />
                            </div>

                            <div className="flex-1">
                                <h4 className="text-[14px] font-black text-slate-800 uppercase leading-snug tracking-tight mb-2">
                                    {nota.title}
                                </h4>
                                <p className="text-[12px] text-slate-500 font-medium leading-relaxed line-clamp-3">
                                    {nota.content}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <Calendar size={12} /> {nota.date}
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase">
                                        <User size={12} /> {nota.author}
                                    </div>
                                </div>
                                <div className="flex gap-2 invisible group-hover:visible transition-all">
                                    <ActionButton
                                        icon={Edit3}
                                        label="Editar"
                                        variant="secondary"
                                        className="flex-1 justify-center py-1 text-[10px]"
                                        onClick={() => openEdit(nota)}
                                    />
                                    <ActionButton
                                        icon={Trash2}
                                        label="Eliminar"
                                        variant="danger"
                                        className="flex-1 justify-center py-1 text-[10px]"
                                        onClick={() => handleDelete(nota.id)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}

                    <button
                        onClick={openCreate}
                        className="border-2 border-dashed border-slate-200 hover:border-[#003366] hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-4 p-12 min-h-[250px] group"
                    >
                        <div className="p-4 bg-slate-100 rounded-full text-slate-300 group-hover:text-[#003366] group-hover:bg-blue-50 transition-colors">
                            <Plus size={32} />
                        </div>
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-[3px] group-hover:text-[#003366]">Adicionar Nota</span>
                    </button>
                </div>
            </div>

            {/* Modal de Edição/Criação */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-2xl shadow-2xl border border-[#C8D1D9] animate-in zoom-in-95 duration-200 outline-none">
                        <div className="bg-[#003366] p-6 flex justify-between items-center text-white">
                            <div className="flex items-center gap-3">
                                <StickyNote size={20} />
                                <h2 className="text-[16px] font-black uppercase tracking-tight">
                                    {editingNota ? 'Editar Nota Explicativa' : 'Nova Nota Explicativa'}
                                </h2>
                            </div>
                            <button onClick={() => setShowModal(false)} className="hover:rotate-90 transition-transform">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 max-h-[80vh] overflow-auto custom-scrollbar">
                            <FormField label="Título da Nota" fullWidth>
                                <ERPInput
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Ex: Políticas Contabilísticas para 2026"
                                    className="font-black border-[#C8D1D9]"
                                />
                            </FormField>

                            <FormField label="Conteúdo Detalhado" fullWidth>
                                <ERPTextarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Descreva aqui os detalhes complementares, justificações de lançamentos ou notas técnicas..."
                                    rows={8}
                                    className="border-[#C8D1D9]"
                                />
                            </FormField>

                            <div className="grid grid-cols-2 gap-6">
                                <FormField label="Autor / Responsável">
                                    <ERPInput
                                        value={formData.author}
                                        onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                        placeholder="Nome completo"
                                        className="border-[#C8D1D9]"
                                    />
                                </FormField>
                                <FormField label="Estado">
                                    <ERPSelect
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as Nota['status'] })}
                                    >
                                        <option value="Em Rascunho">Em Rascunho</option>
                                        <option value="Revisão">Aguardando Revisão</option>
                                        <option value="Finalizado">Concluído / Publicado</option>
                                    </ERPSelect>
                                </FormField>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-[#C8D1D9] flex justify-end gap-3">
                            <ActionButton
                                icon={X}
                                label="Descartar"
                                variant="secondary"
                                onClick={() => setShowModal(false)}
                            />
                            <ActionButton
                                icon={Save}
                                label={loading ? "Gravando..." : (editingNota ? "Actualizar Nota" : "Publicar Nota")}
                                variant="primary"
                                onClick={handleSave}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
