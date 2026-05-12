'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Upload, FileText, Type, Info, Settings2, FileCode } from 'lucide-react';
import { toast } from 'sonner';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    ERPTextarea,
    ERPSelect
} from '@/components/ui/ERPPageWrapper';

export default function NewDocumentPage() {
    const router = useRouter();
    const [mode, setMode] = useState<'EDITOR' | 'UPLOAD'>('EDITOR');
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        content: '', // HTML content or URL
        category: 'GERAL'
    });

    const handleSave = async () => {
        if (!formData.title) {
            toast.error('O título é obrigatório');
            return;
        }

        setLoading(true);
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description || '');
            data.append('category', formData.category);
            data.append('type', mode === 'EDITOR' ? 'CUSTOM' : 'UPLOAD');

            if (mode === 'EDITOR') {
                data.append('content', formData.content);
            } else {
                const file = (formData as any).file;
                if (!file) {
                    toast.error('Por favor selecione um arquivo');
                    setLoading(false);
                    return;
                }
                data.append('file', file);
            }

            const res = await fetch('/api/rh/documents', {
                method: 'POST',
                body: data
            });

            if (res.ok) {
                toast.success('Modelo criado com sucesso!');
                router.push('/rh/documentos');
            } else {
                toast.error('Erro ao criar modelo');
            }
        } catch (err) {
            console.error(err);
            toast.error('Erro ao salvar');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9] p-6 animate-fade-in">
            <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">

                <ContextHeader
                    title="Configuração de Novo Modelo"
                    subtitle="Defina a estrutura técnica e o conteúdo base para novos documentos do sistema"
                    action={
                        <div className="flex gap-2">
                            <ActionButton
                                label="CANCELAR"
                                icon={ArrowLeft}
                                variant="secondary"
                                onClick={() => router.back()}
                            />
                            <ActionButton
                                label={loading ? "SALVANDO..." : "SALVAR MODELO ESTRUTURADO"}
                                icon={Save}
                                variant="primary"
                                onClick={handleSave}
                                disabled={loading}
                            />
                        </div>
                    }
                />

                <div className="grid grid-cols-12 gap-6">

                    {/* Lateral: Definições e Metadados */}
                    <div className="col-span-4 flex flex-col gap-6">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-6 flex flex-col gap-5">
                            <SectionHeader title="Metadados do Documento" icon={Settings2} />

                            <FormField label="Título Identificador">
                                <ERPInput
                                    placeholder="Ex: Contrato de Confidencialidade v2"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </FormField>

                            <FormField label="Categoria Operacional">
                                <ERPSelect
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="GERAL">Administração Geral</option>
                                    <option value="CONTRATOS">Contratos Laborais</option>
                                    <option value="ESTATUTOS">Estatutos e Regras</option>
                                    <option value="DISCIPLINAR">Ações Disciplinares</option>
                                </ERPSelect>
                            </FormField>

                            <FormField label="Resumo Técnico">
                                <ERPTextarea
                                    placeholder="Descreva a finalidade jurídica ou administrativa deste modelo..."
                                    className="min-h-[100px]"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </FormField>
                        </div>

                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-6 flex flex-col gap-4">
                            <SectionHeader title="Metodologia de Ingresso" icon={FileCode} />
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setMode('EDITOR')}
                                    className={`flex items-center justify-center gap-2 p-3 text-[10px] font-black uppercase tracking-widest border transition-all ${mode === 'EDITOR'
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-lg'
                                            : 'bg-white text-slate-400 border-[#C8D1D9] hover:border-slate-400'
                                        }`}
                                >
                                    <Type size={14} /> Editor de Texto
                                </button>
                                <button
                                    onClick={() => setMode('UPLOAD')}
                                    className={`flex items-center justify-center gap-2 p-3 text-[10px] font-black uppercase tracking-widest border transition-all ${mode === 'UPLOAD'
                                            ? 'bg-[#005FB8] text-white border-[#005FB8] shadow-lg'
                                            : 'bg-white text-slate-400 border-[#C8D1D9] hover:border-slate-400'
                                        }`}
                                >
                                    <Upload size={14} /> Link Estático
                                </button>
                            </div>
                            <div className="p-3 bg-blue-50/50 border border-blue-100/50 rounded flex gap-3">
                                <Info size={16} className="text-[#005FB8] shrink-0" />
                                <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed tracking-tight">
                                    O modo editor permite o uso de variáveis dinâmicas como {"{{nome}}"} e {"{{nif}}"} que serão substituídas no momento da geração.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Central: Editor de Conteúdo */}
                    <div className="col-span-8">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm min-h-[600px] flex flex-col">
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#fafbfc]">
                                <div className="flex items-center gap-2 text-slate-900">
                                    <FileText size={18} />
                                    <span className="text-[11px] font-black uppercase tracking-widest">
                                        {mode === 'EDITOR' ? 'Estrutura HTML do Modelo' : 'Interface de Upload de Recurso'}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <div className="w-2 h-2 rounded-full bg-slate-200" />
                                    <div className="w-2 h-2 rounded-full bg-slate-200" />
                                    <div className="w-2 h-2 rounded-full bg-slate-200" />
                                </div>
                            </div>

                            <div className="flex-1 p-6 flex flex-col">
                                {mode === 'EDITOR' ? (
                                    <textarea
                                        className="flex-1 w-full bg-[#fafbfc] border border-[#C8D1D9] p-8 text-[12px] font-mono leading-relaxed text-slate-700 outline-none focus:border-[#005FB8] transition-all resize-none shadow-inner"
                                        placeholder="<p>Escreva aqui o conteúdo do seu contrato ou documento...</p>&#10;&#10;Use tags HTML para formatação avançada se necessário."
                                        value={formData.content}
                                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    />
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center border-4 border-dashed border-slate-100 bg-slate-50/30 rounded-lg p-12">
                                        <div className="w-20 h-20 bg-white border border-[#C8D1D9] shadow-sm flex items-center justify-center mb-6">
                                            <Upload size={32} className="text-slate-300" />
                                        </div>
                                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-600 mb-2">Seleção de Arquivo Digital</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-8 text-center max-w-sm">
                                            Selecione um arquivo PDF ou Imagem para hospedar como minuta fixa no repositório do sistema.
                                        </p>
                                        <input
                                            type="file"
                                            className="hidden"
                                            id="file-upload"
                                            onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (file) setFormData({ ...formData, file: file } as any);
                                            }}
                                        />
                                        <label
                                            htmlFor="file-upload"
                                            className="px-6 py-3 bg-white border-2 border-slate-900 text-slate-900 text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-slate-900 hover:text-white transition-all shadow-md"
                                        >
                                            Escolher Arquivo do Disco
                                        </label>

                                        {(formData as any).file && (
                                            <div className="mt-6 flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 animate-in slide-in-from-bottom-2">
                                                <div className="p-2 bg-emerald-500 text-white">
                                                    <FileText size={16} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-black text-emerald-900 uppercase">Arquivo Carregado</span>
                                                    <span className="text-[9px] font-bold text-emerald-600 truncate max-w-[200px]">{(formData as any).file.name}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-[#fafbfc] border-t border-slate-100 flex justify-between items-center px-8">
                                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                    Modo: {mode} • Motor de Renderização v2.1
                                </div>
                                <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    <Settings2 size={12} /> Configuração Segura
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Background Branding Elements */}
            <div className="fixed bottom-0 right-0 p-8 opacity-[0.03] pointer-events-none select-none">
                <h1 className="text-[120px] font-black tracking-tighter leading-none uppercase">DOCS</h1>
            </div>
        </div>
    );
}
