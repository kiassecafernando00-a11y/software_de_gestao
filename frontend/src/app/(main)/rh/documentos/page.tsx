'use client';

import { useState, useEffect } from 'react';
import {
    FileText, Download, Printer, ArrowLeft, FileSignature, Briefcase, BadgeCheck, User,
    Plus, Upload, Trash2, PenTool, Search, ChevronRight, Info, Settings2, FileCheck
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';

export default function DocumentsPage() {
    const router = useRouter();
    const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [customDocs, setCustomDocs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const systemDocs = [
        {
            id: 'contract_unlimited',
            title: 'Contrato de Trabalho (Indeterminado)',
            description: 'Minuta padrão para contratos sem termo de validade.',
            icon: FileSignature,
            color: '#005FB8',
            type: 'SYSTEM'
        },
        {
            id: 'contract_fixed',
            title: 'Contrato de Trabalho (Termo Certo)',
            description: 'Para colaboradores temporários ou projetos específicos.',
            icon: Briefcase,
            color: '#10b981',
            type: 'SYSTEM'
        },
        {
            id: 'declaration_service',
            title: 'Declaração de Serviço',
            description: 'Comprovativo oficial de vínculo laboral ativo.',
            icon: BadgeCheck,
            color: '#8b5cf6',
            type: 'SYSTEM'
        },
        {
            id: 'disciplinary',
            title: 'Nota Disciplinar',
            description: 'Modelo normativo para registro de ações disciplinares.',
            icon: FileText,
            color: '#ef4444',
            type: 'SYSTEM'
        }
    ];

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [usersRes, docsRes] = await Promise.all([
                    fetch('/api/admin/users'),
                    fetch('/api/rh/documents')
                ]);

                if (usersRes.ok) setUsers(await usersRes.json());
                if (docsRes.ok) setCustomDocs(await docsRes.json());
            } catch (err) {
                console.error(err);
                toast.error('Falha na comunicação com o servidor de documentos');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleDelete = async (e: any, id: string) => {
        e.stopPropagation();
        if (!window.confirm('Confirma a exclusão definitiva deste modelo de documento?')) return;

        const toastId = toast.loading('Removendo modelo...');
        try {
            const res = await fetch(`/api/rh/documents?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                setCustomDocs(prev => prev.filter(d => d.id !== id));
                if (selectedDoc?.id === id) setSelectedDoc(null);
                toast.success('Modelo removido do repositório', { id: toastId });
            } else {
                toast.error('Erro ao processar exclusão', { id: toastId });
            }
        } catch (err) {
            toast.error('Erro de rede ao tentar excluir', { id: toastId });
        }
    };

    const handleCreate = () => {
        router.push('/rh/documentos/novo');
    };

    const allDocs = [...systemDocs, ...customDocs].filter(doc =>
        doc.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner h-screen overflow-hidden">

                {/* Header */}
                <ContextHeader
                    title="Central de Documentação e Minutas"
                    subtitle="Repositório inteligente de contratos, declarações e normativos internos"
                    action={
                        <div className="flex gap-2">
                            <ActionButton label="Repositório Cloud" icon={Settings2} variant="secondary" />
                            <ActionButton label="Novo Modelo" icon={Plus} variant="primary" onClick={handleCreate} />
                        </div>
                    }
                />

                <div className="flex flex-1 gap-6 overflow-hidden min-h-0">

                    {/* Sidebar: Document List */}
                    <div className="w-[450px] bg-white border border-[#C8D1D9] shadow-sm flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-slate-100 bg-[#fafbfc]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Localizar modelo de documento..."
                                    className="w-full pl-10 pr-4 py-2 bg-white border border-[#C8D1D9] text-[11px] font-bold uppercase tracking-tight focus:border-[#005FB8] outline-none transition-all placeholder:text-slate-300"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-1 space-y-1">
                            {allDocs.map((doc: any) => {
                                const isSelected = selectedDoc?.id === doc.id;
                                const Icon = doc.icon || FileText;

                                return (
                                    <div
                                        key={doc.id}
                                        onClick={() => setSelectedDoc(doc)}
                                        className={`group p-4 cursor-pointer transition-all border flex items-start gap-4 hover:translate-x-1 ${isSelected
                                                ? 'bg-[#005FB8]/5 border-[#005FB8] shadow-inner'
                                                : 'bg-white border-transparent hover:bg-slate-50 hover:border-[#C8D1D9]'
                                            }`}
                                    >
                                        <div className={`p-2.5 shadow-sm transition-colors ${isSelected ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400 group-hover:text-slate-600'
                                            }`}>
                                            <Icon size={20} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                {doc.type === 'SYSTEM' && (
                                                    <span className="text-[8px] font-black text-[#005FB8] uppercase tracking-widest bg-blue-50 px-1.5 py-0.5 border border-blue-100">OFICIAL</span>
                                                )}
                                                <h3 className={`text-[11px] font-black uppercase tracking-tight truncate ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>
                                                    {doc.title}
                                                </h3>
                                            </div>
                                            <p className="text-[9px] font-bold text-slate-400 line-clamp-1 leading-tight uppercase">
                                                {doc.description || 'Nenhuma descrição técnica disponível'}
                                            </p>
                                        </div>

                                        <div className={`transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                            {doc.type === 'CUSTOM' ? (
                                                <button
                                                    onClick={(e) => handleDelete(e, doc.id)}
                                                    className="p-1.5 text-slate-300 hover:text-rose-600 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            ) : (
                                                <ChevronRight size={16} className="text-slate-300" />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Preview / Work Area */}
                    <div className="flex-1 bg-white border border-[#C8D1D9] shadow-sm flex flex-col overflow-hidden relative">
                        {selectedDoc ? (
                            <div className="flex flex-col h-full animate-in fade-in duration-500">
                                <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                    <div className="flex gap-6">
                                        <div className="w-16 h-20 bg-white border-2 border-slate-900 flex flex-col items-center justify-center shadow-lg transform -rotate-3">
                                            <FileCheck size={24} className="text-slate-900" />
                                            <div className="mt-2 w-8 h-0.5 bg-slate-200" />
                                            <div className="mt-1 w-6 h-0.5 bg-slate-200" />
                                        </div>
                                        <div className="flex flex-col justify-center">
                                            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-1">
                                                {selectedDoc.title}
                                            </h2>
                                            <div className="flex gap-4 items-center">
                                                <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <Info size={12} /> ID: {selectedDoc.id}
                                                </div>
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Padrão Verificado</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <ActionButton label="Pré-visualizar" icon={Printer} variant="secondary" />
                                        {selectedDoc.type === 'UPLOAD' ? (
                                            <ActionButton
                                                label="BAIXAR ARQUIVO"
                                                icon={Download}
                                                variant="primary"
                                                onClick={() => window.open(selectedDoc.content, '_blank')}
                                            />
                                        ) : (
                                            <ActionButton
                                                label="GERAR DOCUMENTO"
                                                icon={PenTool}
                                                variant="primary"
                                                onClick={() => router.push(`/rh/documentos/${selectedDoc.id}?type=${selectedDoc.id}`)}
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="flex-1 p-12 overflow-y-auto bg-[#fafbfc]">
                                    <div className="max-w-[700px] mx-auto bg-white shadow-2xl border border-slate-200 p-12 min-h-[1000px] flex flex-col items-center justify-center opacity-60">
                                        <FileText size={48} className="text-slate-200 mb-4" />
                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
                                            Visualização Segura do Modelo
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-300 animate-in fade-in duration-700">
                                <div className="w-32 h-32 rounded-full bg-slate-50 border-4 border-dashed border-slate-100 flex items-center justify-center mb-6">
                                    <FileText size={64} className="opacity-10" />
                                </div>
                                <h3 className="text-lg font-black uppercase tracking-widest text-slate-400">Seleção de Modelo</h3>
                                <p className="text-xs font-bold uppercase tracking-tight mt-2 text-slate-300">
                                    Selecione um documento no painel lateral para ação rápida
                                </p>
                            </div>
                        )}

                        {/* Decorative Background Pattern */}
                        <div className="absolute top-0 right-0 w-64 h-64 opacity-[0.02] pointer-events-none">
                            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                                <path d="M0 0h100v100H0z" />
                            </svg>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
