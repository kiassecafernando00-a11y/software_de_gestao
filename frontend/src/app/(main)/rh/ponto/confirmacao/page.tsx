'use client';

import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Clock, Calendar, TrendingUp, ChevronLeft, User, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import Link from 'next/link';

export default function ConfirmacaoPage() {
    const searchParams = useSearchParams();

    const status = searchParams.get('status');
    const action = searchParams.get('action');
    const name = searchParams.get('name');
    const time = searchParams.get('time');
    const date = searchParams.get('date');
    const message = searchParams.get('message');
    const totalHours = searchParams.get('totalHours');
    const overtime = searchParams.get('overtime');

    const isSuccess = status === 'success';
    const isEntrada = action === 'entrada';

    useEffect(() => {
        if (isSuccess) {
            const timer = setTimeout(() => {
                window.location.href = '/rh/ponto';
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [isSuccess]);

    return (
        <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 ${isSuccess ? 'bg-[#064e4b]' : 'bg-[#7f1d2d]'}`}>

            {/* Header Mobile Style */}
            <div className="p-6 flex items-center justify-between border-b border-white/10 bg-black/10 backdrop-blur-md">
                <Link href="/rh/ponto" className="text-white/40 hover:text-white transition-colors">
                    <ChevronLeft size={24} />
                </Link>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Confirmação Digital</span>
                <div className="w-6" /> {/* Spacer */}
            </div>

            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">

                {/* Visual Feedback Circle */}
                <div className={`relative mb-8 animate-in zoom-in-50 duration-500`}>
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center border-4 shadow-2xl ${isSuccess ? 'border-emerald-400 bg-emerald-500/10 shadow-emerald-500/20' : 'border-rose-400 bg-rose-500/10 shadow-rose-500/20'}`}>
                        {isSuccess ? (
                            <CheckCircle size={64} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                        ) : (
                            <XCircle size={64} className="text-rose-400 drop-shadow-[0_0_10px_rgba(251,113,133,0.5)]" />
                        )}
                    </div>
                </div>

                {/* Status Title */}
                <h1 className="text-3xl font-black text-white uppercase tracking-tight mb-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {isSuccess ? (
                        isEntrada ? 'Check-in Efetuado' : 'Check-out Efetuado'
                    ) : 'Falha no Registro'}
                </h1>

                {name && (
                    <div className="flex items-center gap-2 mb-8 px-4 py-1.5 bg-black/20 rounded-full border border-white/5 animate-in fade-in duration-1000">
                        <User size={14} className="text-white/40" />
                        <span className="text-sm font-bold text-white/90 uppercase tracking-tighter">{name}</span>
                    </div>
                )}

                {/* Info Card */}
                <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-sm p-8 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                    {isSuccess ? (
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col items-center">
                                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Horário de Registro</span>
                                <div className="flex items-center gap-3">
                                    <Clock size={20} className="text-emerald-400" />
                                    <span className="text-5xl font-black text-white tabular-nums drop-shadow-sm font-mono">{time}</span>
                                </div>
                            </div>

                            <div className="h-px bg-white/10 w-full" />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col items-center border-r border-white/5">
                                    <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Data</span>
                                    <span className="text-xs font-bold text-white/80">{date}</span>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Servidor</span>
                                    <span className="text-xs font-bold text-emerald-400">ONLINE</span>
                                </div>
                            </div>

                            {totalHours && (
                                <div className="mt-4 pt-6 border-t border-white/10 flex flex-col items-center">
                                    <div className="flex items-center gap-2 mb-2">
                                        <TrendingUp size={16} className="text-emerald-400" />
                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Resumo de Horas</span>
                                    </div>
                                    <div className="text-2xl font-black text-white">{totalHours}H Trabalhadas</div>
                                    {overtime && parseFloat(overtime) > 0 && (
                                        <div className="text-[10px] font-black text-yellow-500 uppercase mt-1">+{overtime}H Horas Extras</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <ShieldAlert size={40} className="text-rose-400 mb-2" />
                            <p className="text-sm font-bold text-rose-200 leading-relaxed uppercase tracking-tight">
                                {message || 'O sistema não conseguiu identificar este código QR.'}
                            </p>
                            <span className="text-[9px] font-black text-white/40 uppercase tracking-tighter bg-black/30 px-3 py-1 mt-4">Tente novamente ou contacte o RH</span>
                        </div>
                    )}
                </div>

                {/* Footer Message */}
                {isSuccess && (
                    <div className="mt-12 flex flex-col items-center gap-4 opacity-50 animate-pulse">
                        <span className="text-[9px] font-bold text-white uppercase tracking-[0.3em]">Redirecionando...</span>
                        <div className="w-12 h-1 bg-white/20 relative">
                            <div className="absolute top-0 left-0 h-full bg-emerald-400 w-full animate-[progress_5s_linear_forwards]" />
                        </div>
                    </div>
                )}
            </main>

            {/* Manual Action */}
            <div className="p-8 mt-auto">
                <button
                    onClick={() => window.location.href = '/rh/ponto'}
                    className="w-full py-4 bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all"
                >
                    Voltar ao Portal
                </button>
            </div>

            <style jsx>{`
                @keyframes progress {
                    0% { width: 0%; }
                    100% { width: 100%; }
                }
            `}</style>
        </div>
    );
}
