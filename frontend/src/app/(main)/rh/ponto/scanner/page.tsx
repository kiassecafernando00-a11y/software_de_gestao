'use client';

import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, CheckCircle, XCircle, Clock, User, ChevronLeft, RefreshCw, History, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';

interface ScanResult {
    action: 'CHECK_IN' | 'CHECK_OUT';
    message: string;
    user: {
        name: string;
        mobilePhone?: string;
    };
    time: string;
    totalHours?: string;
    overtime?: string;
}

export default function QRScannerPage() {
    const [scanning, setScanning] = useState(false);
    const [lastScan, setLastScan] = useState<ScanResult | null>(null);
    const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'pending'>('pending');

    useEffect(() => {
        if (scanning) {
            initializeScanner();
        }
        return () => {
            stopScanner();
        };
    }, [scanning]);

    const initializeScanner = async () => {
        try {
            const scanner = new Html5Qrcode("qr-reader");
            scannerRef.current = scanner;

            await scanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 }
                },
                onScanSuccess,
                onScanFailure
            );

            setCameraPermission('granted');
            toast.success('Scanner de Ponto Ativo');
        } catch (err: any) {
            console.error('Scanner error:', err);
            if (err.name === 'NotAllowedError') {
                setCameraPermission('denied');
                toast.error('Permissão de câmera negada');
            } else {
                toast.error('Câmera não disponível');
            }
            setScanning(false);
        }
    };

    const startScanner = () => setScanning(true);

    const stopScanner = async () => {
        if (scannerRef.current && scanning) {
            try {
                await scannerRef.current.stop();
                scannerRef.current.clear();
                scannerRef.current = null;
                setScanning(false);
            } catch (err) {
                console.error('Error stopping scanner:', err);
            }
        }
    };

    const onScanSuccess = async (decodedText: string) => {
        await stopScanner();
        const toastId = toast.loading("Validando identificador...");

        try {
            const res = await fetch('/api/hr/attendance/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode: decodedText })
            });

            if (res.ok) {
                const data: ScanResult = await res.json();
                setLastScan(data);
                setRecentScans(prev => [data, ...prev.slice(0, 4)]);

                toast.success(
                    data.action === 'CHECK_IN'
                        ? `Entrada: ${data.user.name}`
                        : `Saída: ${data.user.name}`,
                    { id: toastId }
                );

                // Auto-restart
                setTimeout(() => { if (!scanning) startScanner(); }, 2500);
            } else {
                const error = await res.json();
                toast.error(error.error || 'Identificador Inválido', { id: toastId });
                setLastScan(null);
                setTimeout(() => { if (!scanning) startScanner(); }, 1500);
            }
        } catch (error) {
            toast.error('Erro de conexão com servidor', { id: toastId });
            setTimeout(() => { if (!scanning) startScanner(); }, 1500);
        }
    };

    const onScanFailure = () => { };

    return (
        <div className="flex flex-col min-h-screen bg-[#0F172A]">
            {/* Header Navigation */}
            <div className="bg-slate-900 border-b border-white/10 p-4 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md">
                <div className="flex flex-col">
                    <Link href="/rh/ponto" className="flex items-center gap-2 group mb-0.5">
                        <ChevronLeft size={12} className="text-slate-500 group-hover:text-blue-400" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Módulo RH</span>
                    </Link>
                    <h1 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Camera size={14} className="text-blue-400" /> Terminal de Assiduidade
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    {scanning && (
                        <div className="flex items-center gap-2 bg-blue-500/10 px-3 py-1 border border-blue-500/20 rounded-full">
                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">Scanner Ativo</span>
                        </div>
                    )}
                    <ActionButton
                        label={scanning ? "Parar" : "Ligar"}
                        icon={scanning ? X : Camera}
                        variant={scanning ? "secondary" : "primary"}
                        onClick={scanning ? stopScanner : startScanner}
                        className="!h-8 text-[10px]"
                    />
                </div>
            </div>

            <div className="p-6 grid grid-cols-12 gap-6 max-w-[1400px] mx-auto w-full">
                {/* Scanner Section */}
                <div className="col-span-12 lg:col-span-7 flex flex-col gap-4">
                    <div className="bg-slate-800/50 border border-white/5 rounded-sm p-4 h-[500px] relative flex flex-col items-center justify-center overflow-hidden shadow-2xl">
                        {!scanning ? (
                            <div className="flex flex-col items-center text-center max-w-xs animate-in zoom-in-95">
                                <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mb-6 border border-white/10 shrink-0">
                                    <Camera size={32} className="text-slate-400" />
                                </div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">Terminal Offline</h2>
                                <p className="text-slate-400 text-xs leading-relaxed mb-8">
                                    O scanner de QR Code está desligado. Ative a câmera para iniciar o registro de ponto dos colaboradores.
                                </p>
                                <button
                                    onClick={startScanner}
                                    className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] flex items-center gap-3"
                                >
                                    <Camera size={16} /> Inicializar Scanner
                                </button>
                            </div>
                        ) : (
                            <div className="w-full h-full relative border-4 border-blue-500/30 overflow-hidden bg-black">
                                <div id="qr-reader" className="w-full h-full object-cover [&>video]:!object-cover [&>video]:!h-full" />

                                {/* Overlay Scanner */}
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-64 h-64 border-2 border-dashed border-white/20 relative">
                                        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-blue-500" />
                                        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-blue-500" />
                                        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-blue-500" />
                                        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-blue-500" />
                                        <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500/50 animate-[scan_2s_infinite]" />
                                    </div>
                                </div>

                                <button
                                    onClick={stopScanner}
                                    className="absolute bottom-6 right-6 p-4 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors shadow-lg"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status & History Section */}
                <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">

                    {/* Feedback Visual Imediato */}
                    {lastScan ? (
                        <div className={`p-6 border-l-4 shadow-lg animate-in slide-in-from-right-8 bg-slate-800/80 backdrop-blur-sm ${lastScan.action === 'CHECK_IN' ? 'border-emerald-500' : 'border-blue-500'}`}>
                            <div className="flex items-center justify-between mb-4">
                                <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${lastScan.action === 'CHECK_IN' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                    {lastScan.action === 'CHECK_IN' ? 'Entrada Confirmada' : 'Saída Confirmada'}
                                </span>
                                <span className="text-[10px] font-mono text-slate-500">{lastScan.time}</span>
                            </div>
                            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">{lastScan.user.name}</h3>
                            <div className="flex flex-col gap-2 mt-4 text-xs">
                                <div className="flex justify-between items-center text-slate-400 py-2 border-y border-white/5">
                                    <span>Horário do Registro:</span>
                                    <span className="font-bold text-white">{lastScan.time}</span>
                                </div>
                                {lastScan.totalHours && (
                                    <div className="flex justify-between items-center text-slate-400 py-2">
                                        <span>Tempo de Serviço:</span>
                                        <span className="font-bold text-blue-400">{lastScan.totalHours}h</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="p-8 border border-white/5 bg-slate-800/30 flex flex-col items-center justify-center text-center">
                            <Clock size={32} className="text-white/10 mb-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Aguardando Leitura</span>
                        </div>
                    )}

                    {/* Histórico Recente */}
                    <div className="bg-slate-900 border border-white/10 shadow-xl flex flex-col h-full min-h-[300px]">
                        <div className="p-4 border-b border-white/10 flex items-center gap-2 bg-slate-800/40">
                            <History size={16} className="text-slate-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registros Recentes</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {recentScans.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale">
                                    <History size={40} />
                                    <span className="text-[9px] font-black uppercase mt-2">Nenhum Registro</span>
                                </div>
                            ) : (
                                recentScans.map((scan, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-3 bg-white/5 rounded-sm border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className={`w-8 h-8 rounded-sm flex items-center justify-center text-lg ${scan.action === 'CHECK_IN' ? 'bg-emerald-500/20' : 'bg-blue-500/20'}`}>
                                            {scan.action === 'CHECK_IN' ? '✅' : '🏁'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[11px] font-black text-white uppercase truncate">{scan.user.name}</div>
                                            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">
                                                {scan.action === 'CHECK_IN' ? 'Entrada' : 'Saída'} • {scan.time}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes scan {
                    0% { top: 0; }
                    100% { top: 100%; }
                }
                :global(.animate-in) {
                    animation-duration: 0.3s;
                    animation-fill-mode: forwards;
                }
            `}</style>
        </div>
    );
}
