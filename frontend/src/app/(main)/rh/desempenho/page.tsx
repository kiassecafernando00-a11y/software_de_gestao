'use client';

import { useState, useEffect } from 'react';
import {
    Star, Search, Plus, User, FileText, ArrowLeft, Target,
    Award, TrendingUp, Calendar, MoreHorizontal, Filter,
    Download, RefreshCw, MessageSquare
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

export default function PerformancePage() {
    const [reviews, setReviews] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        userId: '',
        rating: 5,
        feedback: '',
        goals: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [revRes, usersRes] = await Promise.all([
                fetch('/api/hr/performance'),
                fetch('/api/admin/users')
            ]);

            if (revRes.ok) setReviews(await revRes.json());
            if (usersRes.ok) setUsers(await usersRes.json());
        } catch (error) {
            console.error(error);
            toast.error('Erro de sincronização com o portal');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const toastId = toast.loading('Processando avaliação...');
        try {
            const res = await fetch('/api/hr/performance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success('Avaliação publicada com sucesso!', { id: toastId });
                setShowModal(false);
                fetchData();
                setFormData({ userId: '', rating: 5, feedback: '', goals: '' });
            } else {
                toast.error('Falha ao registrar avaliação', { id: toastId });
            }
        } catch (error) {
            toast.error('Erro de conexão', { id: toastId });
        }
    };

    const filteredReviews = reviews.filter(rev =>
        rev.user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calc Average Rating
    const avgRating = reviews.length > 0
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                {/* Header */}
                <ContextHeader
                    title="Monitoramento de Desempenho"
                    subtitle="Gestão de competências, feedbacks e métricas de produtividade da equipe"
                    action={
                        <div className="flex gap-2">
                            <ActionButton label="Exportar Análise" icon={Download} variant="secondary" />
                            <ActionButton label="Nova Avaliação" icon={Plus} variant="primary" onClick={() => setShowModal(true)} />
                        </div>
                    }
                />

                {/* Performance KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <KPIItem label="Média Global" value={avgRating} icon={Star} trendValue="Alta Performance" trendType="up" />
                    <KPIItem label="Avaliações no Mês" value={reviews.length.toString()} icon={MessageSquare} trendValue="+12% vs anterior" trendType="up" />
                    <KPIItem label="Metas Alcançadas" value="84%" icon={Target} trendValue="Consolidado" trendType="neutral" />
                    <KPIItem label="Destaques / Awards" value="5" icon={Award} trendValue="Top Performers" trendType="up" />
                </div>

                {/* Filters */}
                <FilterBar
                    onSearch={setSearchTerm}
                    placeholder="Pesquisar por colaborador ou avaliador..."
                    actions={
                        <div className="flex gap-3">
                            <ActionButton label="Filtros" icon={Filter} variant="secondary" />
                            <ActionButton label="Atualizar" icon={RefreshCw} variant="ghost" onClick={fetchData} />
                        </div>
                    }
                />

                {/* Reviews Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-64 bg-white border border-[#C8D1D9] animate-pulse" />
                        ))
                    ) : filteredReviews.length === 0 ? (
                        <div className="col-span-full py-32 flex flex-col items-center justify-center bg-white border border-[#C8D1D9] text-slate-400 font-bold uppercase tracking-widest">
                            <Star size={48} className="mb-4 opacity-20" />
                            Sem avaliações processadas no período
                        </div>
                    ) : (
                        filteredReviews.map(rev => (
                            <div key={rev.id} className="bg-white border border-[#C8D1D9] shadow-sm hover:shadow-md transition-all flex flex-col group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rotate-45 translate-x-8 -translate-y-8 border border-slate-200" />

                                <div className="p-5">
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-12 h-12 border border-[#C8D1D9] p-0.5 bg-slate-50">
                                            {rev.user.photoUrl ? (
                                                <img src={rev.user.photoUrl} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all border border-slate-200" />
                                            ) : (
                                                <div className="w-full h-full bg-[#005FB8]/5 flex items-center justify-center text-[#005FB8]">
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-[#005FB8] uppercase tracking-tighter">{rev.user.jobTitle || 'DPT OPERACIONAL'}</span>
                                            <h3 className="font-black text-slate-900 uppercase tracking-tight truncate max-w-[150px]">{rev.user.name}</h3>
                                        </div>
                                        <div className="ml-auto flex items-center gap-1 bg-slate-900 px-2 py-1 shadow-sm">
                                            <span className="text-xs font-black text-white">{rev.rating}.0</span>
                                            <Star size={10} fill="#f59e0b" color="#f59e0b" />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="bg-[#fafbfc] p-3 border-l-2 border-[#C8D1D9]">
                                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                                <MessageSquare size={10} /> Feedback do Gestor
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-600 leading-relaxed italic line-clamp-3">
                                                "{rev.feedback}"
                                            </p>
                                        </div>

                                        {rev.goals && (
                                            <div className="border-t border-slate-100 pt-3">
                                                <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                                    <Target size={10} /> Objetivos Estratégicos
                                                </div>
                                                <p className="text-[10px] font-bold text-[#005FB8] uppercase tracking-tight">
                                                    {rev.goals}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-6 flex justify-between items-center bg-slate-50 px-3 py-2 border-t border-slate-100 -mx-5 -mb-5">
                                        <div className="flex flex-col">
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Avaliador</span>
                                            <span className="text-[9px] font-black text-slate-700 uppercase tracking-tighter underline">{rev.reviewer.name}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400">
                                            <Calendar size={10} />
                                            {new Date(rev.date).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <button className="absolute top-2 right-2 p-1 text-slate-300 hover:text-[#005FB8] opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreHorizontal size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

            </div>

            {/* MODAL: Nova Avaliação */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white border border-[#C8D1D9] shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-200">
                        <SectionHeader
                            title="Nova Avaliação de Performance"
                            subtitle="Registre o desempenho e as metas para o próximo ciclo operacional"
                        />

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <FormField label="Colaborador Avaliado" required>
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

                            <FormField label="Classificação de Desempenho (Score)" required>
                                <div className="flex gap-4 items-center bg-slate-50 p-4 border border-[#C8D1D9]">
                                    {[1, 2, 3, 4, 5].map(score => (
                                        <button
                                            key={score}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, rating: score })}
                                            className="flex-1 flex flex-col items-center gap-1 group"
                                        >
                                            <Star
                                                size={24}
                                                fill={formData.rating >= score ? "#f59e0b" : "transparent"}
                                                className={formData.rating >= score ? "text-[#f59e0b]" : "text-slate-300 group-hover:text-slate-400"}
                                            />
                                            <span className={`text-[9px] font-black ${formData.rating >= score ? "text-slate-900" : "text-slate-400"}`}>{score}.0</span>
                                        </button>
                                    ))}
                                    <div className="ml-4 pl-4 border-l border-slate-200">
                                        <span className="text-[10px] font-black text-[#005FB8] uppercase tracking-widest">
                                            {formData.rating <= 2 ? 'Crítico' : formData.rating <= 3 ? 'Regular' : formData.rating <= 4 ? 'Bom' : 'Excelente'}
                                        </span>
                                    </div>
                                </div>
                            </FormField>

                            <FormField label="Feedback Detalhado (Pontos Fortes e Melhorias)" required>
                                <ERPTextarea
                                    placeholder="Descreva observações técnicas e comportamentais..."
                                    value={formData.feedback}
                                    onChange={e => setFormData({ ...formData, feedback: e.target.value })}
                                    required
                                    className="min-h-[100px]"
                                />
                            </FormField>

                            <FormField label="Metas e Planos de Ação (Próximo Semestre)">
                                <ERPTextarea
                                    placeholder="Ex: Certificação Azure, Redução de bugs em 15%..."
                                    value={formData.goals}
                                    onChange={e => setFormData({ ...formData, goals: e.target.value })}
                                    className="min-h-[80px]"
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
                                    className="flex-1 px-4 py-2 bg-slate-900 text-[10px] font-black uppercase text-white hover:bg-black transition-all shadow-md"
                                >
                                    PUBLICAR AVALIAÇÃO
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
