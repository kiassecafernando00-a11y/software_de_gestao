'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Upload,
    FileText,
    ArrowRight,
    CheckCircle2,
    AlertTriangle,
    Database,
    Binary,
    Download,
    ArrowLeft,
    RefreshCw,
    ShieldCheck,
    Cpu,
    FileJson,
    Zap,
    History
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ERPPageWrapper,
    ContextHeader,
    ActionButton,
    SectionHeader
} from '@/components/ui/ERPPageWrapper';

export default function DataImportPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const importTypes = [
        { id: 'saft', name: 'SAF-T (AO)', desc: 'Ficheiro de Auditoria Standard para migração total de dados entre softwares certificados.', icon: ShieldCheck, color: '#003366' },
        { id: 'xls', name: 'Excel / CSV', desc: 'Importação estruturada de balancetes de abertura ou listagens extensas de contas.', icon: Database, color: '#3b82f6' },
        { id: 'bank', name: 'Movimentos Bancários', desc: 'Sincronização em massa de ficheiros bancários para conciliação automática.', icon: Binary, color: '#10b981' }
    ];

    const handleNext = () => {
        setLoading(true);
        setTimeout(() => {
            setStep(s => s + 1);
            setLoading(false);
        }, 1200);
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                title="Importação de Dados"
                subtitle="Motor de Sincronização e Migração Assistida"
                icon={RefreshCw}
                onBack={() => router.push('/contabilidade')}
            >
                <ActionButton
                    icon={History}
                    label="Histórico"
                    variant="secondary"
                    onClick={() => toast.info('Histórico em fase de implementação')}
                />
            </ContextHeader>

            {/* Stepper Premium */}
            <div className="bg-slate-50 border-b border-[#C8D1D9] p-6 shadow-inner flex justify-center gap-12 overflow-x-auto shrink-0">
                {[
                    { n: 1, label: 'Origem', desc: 'Fonte dos dados' },
                    { n: 2, label: 'Ficheiro', desc: 'Carregamento' },
                    { n: 3, label: 'Mapeamento', desc: 'Estruturação' },
                    { n: 4, label: 'Processar', desc: 'Integação Final' }
                ].map((s, idx) => (
                    <div key={s.n} className={`flex items-center gap-4 transition-all duration-500 ${step >= s.n ? 'opacity-100' : 'opacity-30'}`}>
                        <div className={`
                            w-10 h-10 flex items-center justify-center font-black text-xs border-2 transition-all
                            ${step > s.n ? 'bg-emerald-500 border-emerald-500 text-white' :
                                step === s.n ? 'bg-[#003366] border-[#003366] text-white shadow-lg shadow-blue-900/20' :
                                    'bg-white border-slate-200 text-slate-400'}
                        `}>
                            {step > s.n ? <CheckCircle2 size={18} /> : s.n}
                        </div>
                        <div className="hidden sm:block">
                            <div className={`text-[10px] font-black uppercase tracking-widest leading-none mb-1 ${step === s.n ? 'text-[#003366]' : 'text-slate-400'}`}>{s.label}</div>
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">{s.desc}</div>
                        </div>
                        {idx < 3 && <div className={`w-8 h-px ${step > s.n ? 'bg-emerald-500' : 'bg-slate-300'}`} />}
                    </div>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-5xl mx-auto pb-20">
                    {step === 1 && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <SectionHeader
                                title="Seleccione a Origem dos Dados"
                                subtitle="Escolha o formato de saída do sistema de origem para iniciar a migração estruturada"
                                icon={Database}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                                {importTypes.map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={handleNext}
                                        disabled={loading}
                                        className="group bg-white border border-[#C8D1D9] p-10 flex flex-col items-center text-center gap-6 hover:border-[#003366] transition-all duration-300 relative shadow-sm hover:shadow-xl"
                                    >
                                        <div className="w-20 h-20 bg-slate-50 border border-slate-100 flex items-center justify-center text-[#003366] group-hover:bg-[#003366] group-hover:text-white transition-all duration-300 shadow-inner">
                                            <type.icon size={36} strokeWidth={1.5} />
                                        </div>
                                        <div>
                                            <h4 className="text-[14px] font-black uppercase tracking-tighter text-[#003366] mb-3">{type.name}</h4>
                                            <p className="text-[11px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">{type.desc}</p>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#003366] opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                            Iniciar Importação <ArrowRight size={14} />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <SectionHeader
                                title="Carregamento de Ficheiro"
                                subtitle="Faça o upload do documento que contém os dados a importar"
                                icon={Upload}
                            />

                            <div className="mt-8 bg-white border border-[#C8D1D9] p-20 flex flex-col items-center justify-center gap-8 text-center shadow-sm border-dashed border-2">
                                <div className="w-24 h-24 bg-slate-50 border border-slate-100 flex items-center justify-center text-[#003366] shadow-inner mb-4">
                                    <Upload size={48} strokeWidth={1} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-[#003366] tracking-tighter uppercase">Arraste o seu ficheiro</h3>
                                    <p className="text-[11px] font-bold text-slate-400 mt-4 uppercase tracking-[0.2em] max-w-md mx-auto leading-relaxed">
                                        Suporta ficheiros SAF-T (XML), Excel (XLSX), CSV ou JSON. <br />
                                        <span className="text-slate-300 mt-2 block">(Tamanho máximo permitido: 100MB)</span>
                                    </p>
                                </div>
                                <div className="flex gap-4 mt-8">
                                    <ActionButton
                                        label="Voltar"
                                        variant="secondary"
                                        onClick={() => setStep(1)}
                                    />
                                    <ActionButton
                                        icon={loading ? RefreshCw : Zap}
                                        label={loading ? "Verificando..." : "Explorar Ficheiros"}
                                        variant="primary"
                                        onClick={handleNext}
                                        disabled={loading}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step >= 3 && (
                        <div className="animate-in fade-in duration-700 mt-20">
                            <div className="bg-white border border-[#C8D1D9] p-24 flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-[#003366]">
                                    <div className="h-full bg-emerald-500 animate-progress w-[60%]" />
                                </div>

                                <div className="relative w-32 h-32 mb-12">
                                    <div className="absolute inset-0 rounded-full border-4 border-slate-50 border-t-[#003366] animate-spin" />
                                    <div className="absolute inset-4 rounded-full border-4 border-slate-50 border-t-emerald-500 animate-spin-slow" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Cpu size={48} className="text-[#003366]" />
                                    </div>
                                </div>

                                <h3 className="text-2xl font-black text-[#003366] tracking-tighter uppercase mb-6">Processamento Adaptativo</h3>
                                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-2xl mx-auto leading-loose">
                                    A nossa IA está a mapear os campos do ficheiro de origem para o Plano Geral de Contas (PGC). <br />
                                    <span className="text-emerald-600">Integridade de Dados: 98.4% detectada</span>
                                </p>

                                <div className="mt-16 flex gap-4">
                                    <ActionButton
                                        label="Cancelar Operação"
                                        variant="danger"
                                        onClick={() => setStep(1)}
                                    />
                                    <ActionButton
                                        icon={RefreshCw}
                                        label="Refazer Mapeamento"
                                        variant="secondary"
                                        onClick={() => toast.info('Reiniciando análise heurística...')}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dúvida / Template Card */}
                    <div className="mt-12 bg-[#003366] p-10 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group shadow-2xl">
                        {/* Background Decor */}
                        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all duration-700" />

                        <div className="bg-white/10 p-5 border border-white/10 backdrop-blur-md">
                            <AlertTriangle className="text-amber-400" size={32} />
                        </div>

                        <div className="flex-1 text-center md:text-left">
                            <h5 className="text-white font-black text-lg uppercase tracking-tight mb-2">Dúvidas sobre a estrutura do ficheiro?</h5>
                            <p className="text-slate-300 text-[11px] font-bold uppercase tracking-widest leading-relaxed max-w-xl">
                                Para garantir uma migração sem erros, recomendamos o uso dos nossos modelos pré-formatados adaptados às exigências da AGT.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                const csv = "Código;Descrição;Débito;Crédito;Data\n11;Caixa;100000;0;01-01-2026\n12;Depósitos à Ordem;250000;0;01-01-2026";
                                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a'); a.href = url;
                                a.download = 'modelo_importacao_standard.csv'; a.click();
                                URL.revokeObjectURL(url);
                                toast.success('Modelo descarregado com sucesso!');
                            }}
                            className="bg-white text-[#003366] px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] shadow-lg hover:bg-slate-50 transition-all flex items-center gap-3 shrink-0"
                        >
                            <Download size={18} /> Descarregar Modelo
                        </button>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @keyframes progress { 0% { width: 0%; } 50% { width: 45%; } 100% { width: 90%; } }
                .animate-progress { animation: progress 10s ease-in-out infinite; }
                .animate-spin-slow { animation: spin 6s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </ERPPageWrapper>
    );
}
