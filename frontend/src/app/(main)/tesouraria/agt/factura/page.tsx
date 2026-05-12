'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    ShieldCheck,
    CheckCircle2,
    XCircle,
    ArrowLeft,
    RefreshCw,
    ScanLine,
    FileText,
    Zap,
    Lock,
    Activity,
    AlertCircle,
    ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

export default function InvoiceIntegrityPage() {
    const router = useRouter();
    const [invoiceNo, setInvoiceNo] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleVerifyAccess = async () => {
        if (!invoiceNo) return toast.error('Insira o número da fatura.');
        setLoading(true);
        setResult(null);

        // Simulação de verificação AGT
        setTimeout(() => {
            const success = Math.random() > 0.2;
            setResult({
                status: success ? 'VALID' : 'INVALID',
                hash: '8f7d9a1c2e4b6g5h8i0j9k8l7m6n5o4p',
                date: new Date().toISOString(),
                certificate: 'CERT-Nexus-2024-X99',
                details: success ? 'Assinatura digital válida e autenticada pela AGT.' : 'Falha na verificação de integridade do documento.'
            });
            setLoading(false);
            if (success) toast.success('Documento validado com sucesso!');
            else toast.error('Alerta de integridade: Documento inválido.');
        }, 1500);
    };

    return (
        <div className="min-h-screen space-y-12 animate-fade-in pb-12 relative overflow-hidden">
            {/* Ambient Pulse */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[160px] -z-10 animate-pulse"></div>

            {/* Header */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-10 pb-10 border-b border-white/5">
                <div className="flex items-center gap-8">
                    <button
                        onClick={() => router.push('/tesouraria')}
                        className="p-5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-[24px] transition-all group border border-white/5 shadow-2xl"
                    >
                        <ArrowLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-[10px] font-black uppercase text-blue-400 tracking-widest flex items-center gap-2 italic">
                                <Zap size={12} className="animate-pulse" /> Certificação v4.1
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 italic">// INVOICE INTEGRITY ENGINE</span>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tighter m-0 italic uppercase flex items-center gap-4">
                            Integridade de <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Documentos</span>
                        </h1>
                        <p className="text-slate-500 font-medium mt-3 italic text-lg opacity-80">Validação criptográfica de assinaturas digitais AGT e RSA-SHA256.</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 w-full xl:w-auto">
                    <div className="glass px-8 py-5 rounded-[28px] border-blue-500/20 flex-1 xl:flex-none flex items-center gap-6">
                        <div className="p-4 bg-blue-600/10 rounded-2xl text-blue-500">
                            <Lock size={24} />
                        </div>
                        <div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocolo Seguro</div>
                            <div className="text-lg font-black text-white italic mt-1 leading-none uppercase">Nexus Core-Security</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Action Segment */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-5 space-y-8">
                    <div className="glass p-10 rounded-[48px] space-y-8 relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 opacity-[0.03] text-blue-500 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
                            <ScanLine size={300} />
                        </div>

                        <div>
                            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Auditoria Expressa</h3>
                            <p className="text-slate-500 font-medium text-sm leading-relaxed">Insira o identificador único do documento impresso para verificar sua autenticidade no servidor central.</p>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-2">Identificador do Documento</label>
                            <input
                                type="text"
                                placeholder="Ex: FR 2024/0001..."
                                value={invoiceNo}
                                onChange={(e) => setInvoiceNo(e.target.value)}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-[24px] px-8 py-6 text-xl font-black italic text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
                            />
                            <button
                                onClick={handleVerifyAccess}
                                disabled={loading}
                                className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white rounded-[24px] font-black uppercase text-xs tracking-[0.3em] flex items-center justify-center gap-4 transition-all shadow-2xl shadow-blue-900/40 relative overflow-hidden group"
                            >
                                {loading ? <RefreshCw className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                                {loading ? 'Auditoria em curso...' : 'Verificar Autenticidade'}
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                            </button>
                        </div>
                    </div>

                    <div className="glass p-10 rounded-[48px] border border-white/5 opacity-60">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-white/5 rounded-2xl text-slate-500">
                                <Activity size={24} />
                            </div>
                            <div>
                                <h4 className="font-black text-white italic uppercase text-sm tracking-widest">Atividade Recente</h4>
                                <p className="text-[10px] font-bold text-slate-600 uppercase mt-1">Última auditoria efetuada há 4 minutos.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-7">
                    {result ? (
                        <div className={`glass p-12 rounded-[56px] min-h-[460px] relative overflow-hidden border-2 transition-all duration-700 ${result.status === 'VALID' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
                            <div className="absolute -bottom-20 -right-20 opacity-[0.05] text-white pointer-events-none">
                                {result.status === 'VALID' ? <CheckCircle2 size={400} /> : <XCircle size={400} />}
                            </div>

                            <div className="relative z-10 flex flex-col justify-between h-full">
                                <div className="space-y-8">
                                    <div className="flex items-center gap-6">
                                        <div className={`p-6 rounded-[32px] shadow-2xl ${result.status === 'VALID' ? 'bg-emerald-500 text-slate-900' : 'bg-red-500 text-slate-900'}`}>
                                            {result.status === 'VALID' ? <ShieldCheck size={48} strokeWidth={2.5} /> : <AlertCircle size={48} strokeWidth={2.5} />}
                                        </div>
                                        <div>
                                            <h2 className="text-4xl font-black tracking-tighter m-0 uppercase italic text-white">
                                                {result.status === 'VALID' ? 'ORIGINAL' : 'INVÁLIDO'}
                                            </h2>
                                            <p className={`font-black uppercase tracking-[0.2em] text-xs mt-1 ${result.status === 'VALID' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {result.status === 'VALID' ? 'Documento Conforme' : 'Violação de Integridade'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <div>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1 italic">Hash de Assinatura</span>
                                                <div className="glass p-5 rounded-2xl font-mono text-xs text-slate-400 break-all border border-white/5">{result.hash}</div>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1 italic">Selo de Auditoria</span>
                                                <div className="glass p-5 rounded-2xl font-black text-lg text-white italic border border-white/5">{result.certificate}</div>
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="p-8 glass rounded-[36px] border border-white/5">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Detalhes da Verificação</span>
                                                <p className="text-white font-medium text-sm leading-relaxed">{result.details}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-12 flex justify-end">
                                    <button className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-[20px] transition-all font-black uppercase text-[10px] tracking-[0.2em] border border-white/5">
                                        Gerar Relatório de Auditoria <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="glass p-12 rounded-[56px] min-h-[460px] flex flex-col items-center justify-center text-center space-y-10 border border-white/5 relative overflow-hidden group">
                            <div className="p-12 bg-white/5 rounded-[48px] text-slate-800 shadow-inner group-hover:scale-105 transition-all duration-1000 rotate-6 group-hover:rotate-0">
                                <ScanLine size={120} strokeWidth={1} className="opacity-40" />
                            </div>
                            <div className="space-y-4 max-w-sm">
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter m-0 opacity-40 italic">Aguardando Auditoria</h3>
                                <p className="text-slate-600 font-medium text-sm leading-relaxed">Insira o identificador à esquerda para processar a integridade fiscal do documento.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
