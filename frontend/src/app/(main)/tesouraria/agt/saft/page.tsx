'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Download,
    History,
    RefreshCw,
    CheckCircle2,
    Calendar,
    ArrowLeft,
    ShieldCheck,
    ArrowRight,
    Zap,
    FileCode,
    Activity,
    Lock
} from 'lucide-react';
import { toast } from 'sonner';

export default function SAFTExportPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await fetch('/api/treasury/agt/saft/history');
            if (res.ok) setHistory(await res.json());
        } catch (error) { }
    };

    const handleExport = async () => {
        setLoading(true);
        toast.info('Iniciando criptografia e empacotamento XML...');
        try {
            const res = await fetch('/api/treasury/agt/saft/generate', { method: 'POST' });
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `SAFT_AO_${new Date().getFullYear()}.xml`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                toast.success('Protocolo SAF-T gerado com sucesso!');
                fetchHistory();
            } else {
                toast.error('Ocorreu um erro na validação do esquema XML.');
            }
        } catch (error) {
            toast.error('Erro crítico na exportação SAF-T.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen space-y-10 animate-fade-in pb-12 relative overflow-hidden">
            {/* Ambient Lighting Background */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

            {/* Header */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-8 pb-10 border-b border-white/5">
                <div className="flex items-center gap-8">
                    <button
                        onClick={() => router.push('/tesouraria')}
                        className="p-5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-[24px] transition-all group border border-white/5 shadow-xl"
                    >
                        <ArrowLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-[10px] font-black uppercase text-blue-400 tracking-widest flex items-center gap-2 italic">
                                <ShieldCheck size={12} className="animate-pulse" /> Protocolo de Auditoria AGT
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 italic">// SAFT-AO MODULE</span>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tighter m-0 italic uppercase flex items-center gap-4">
                            Auditoria <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">SAF-T (AO)</span>
                        </h1>
                        <p className="text-slate-500 font-medium mt-3 italic text-lg opacity-80">Geração de arquivo mestre fiscal conforme Portaria n.º 274/19.</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="glass px-6 py-4 rounded-[20px] border border-blue-500/20 flex items-center gap-4">
                        <Activity size={20} className="text-blue-400" />
                        <div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estado do Sistema</div>
                            <div className="text-xs font-bold text-emerald-400 flex items-center gap-2 uppercase">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Sincronizado
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleExport}
                        disabled={loading}
                        className="px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center gap-4 shadow-2xl shadow-blue-900/40 relative overflow-hidden group transition-all"
                    >
                        {loading ? <RefreshCw size={22} className="animate-spin" /> : <Download size={22} />}
                        {loading ? 'Processando...' : 'Exportar Arquivo XML'}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </button>
                </div>
            </div>

            {/* History Card */}
            <div className="glass-card rounded-[40px] overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 p-10 text-blue-500/5 rotate-12 pointer-events-none">
                    <FileCode size={200} />
                </div>

                <div className="p-10 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-400 shadow-inner">
                            <History size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Histórico de Auditoria</h3>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Logs de geração cronológicos</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="glass px-6 py-3 rounded-xl border border-white/5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Total: {history.length} Registos
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50">
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-blue-500/50">DATA DA GERAÇÃO</th>
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-blue-500/50">REFERÊNCIA / ARQUIVO</th>
                                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b-2 border-blue-500/50 text-right">HASH / ESTADO</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="py-24 text-center">
                                        <div className="flex flex-col items-center gap-6">
                                            <div className="p-8 bg-white/5 rounded-full border border-white/5 text-slate-700">
                                                <Lock size={48} strokeWidth={1} />
                                            </div>
                                            <div className="text-slate-500 font-black italic uppercase tracking-widest opacity-60">Nenhum protocolo de auditoria registado anteriormente.</div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                history.map((h) => (
                                    <tr key={h.id} className="hover:bg-blue-500/5 transition-colors group">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-4 text-white font-black text-lg italic tracking-tight group-hover:text-blue-400 transition-colors">
                                                <Calendar size={20} className="text-slate-600 group-hover:animate-pulse" />
                                                {new Date(h.createdAt).toLocaleString('pt-PT')}
                                            </div>
                                            <div className="text-[10px] font-black text-slate-600 mt-1 uppercase tracking-tighter opacity-70">SESSÃO INICIADA POR ADMINISTRADOR ERP</div>
                                        </td>
                                        <td className="px-10 py-8 font-mono text-sm text-slate-400 group-hover:text-blue-200 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full group-hover:animate-ping"></div>
                                                {h.fileName}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex items-center justify-end gap-3 px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl group-hover:scale-105 transition-transform shadow-2xl">
                                                <div className="text-right">
                                                    <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic leading-none">VALIDADO</div>
                                                    <div className="text-[8px] font-medium text-slate-500 uppercase tracking-tighter mt-1 opacity-50">Assinatura Certificada</div>
                                                </div>
                                                <CheckCircle2 size={24} className="text-emerald-500" />
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Compliance Grid Sidebar Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
                <div className="glass p-10 rounded-[48px] border border-white/5 relative overflow-hidden group">
                    <div className="absolute bottom-0 right-0 p-10 text-blue-500/5 rotate-12 transition-transform duration-1000 group-hover:scale-110">
                        <Zap size={140} />
                    </div>
                    <h4 className="text-xl font-black text-white italic uppercase tracking-tighter mb-4 flex items-center gap-3">
                        <Zap size={20} className="text-blue-400" /> Integridade de Dados
                    </h4>
                    <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-sm">O motor de auditoria Nexus verifica automaticamente as assinaturas RSA em tempo real antes da exportação final para garantir conformidade de 100%.</p>
                </div>

                <div className="glass p-10 rounded-[48px] border border-white/5 relative overflow-hidden group">
                    <div className="absolute bottom-0 right-0 p-10 text-blue-500/5 rotate-12 transition-transform duration-1000 group-hover:scale-110">
                        <Lock size={140} />
                    </div>
                    <h4 className="text-xl font-black text-white italic uppercase tracking-tighter mb-4 flex items-center gap-3">
                        <Lock size={20} className="text-blue-400" /> Protocolo de Segurança
                    </h4>
                    <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-sm">Os logs de geração são imutáveis e protegidos por permissões de nível administrativo, garantindo a trilha de auditoria exigida pela AGT.</p>
                </div>
            </div>
        </div>
    );
}
