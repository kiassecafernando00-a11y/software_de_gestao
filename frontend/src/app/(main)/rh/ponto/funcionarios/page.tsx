'use client';

import { useState, useEffect } from 'react';
import {
    QrCode, Download, Printer, LogIn, LogOut,
    RefreshCw, Globe, Search, ChevronLeft, Save,
    User, Smartphone, Info
} from 'lucide-react';
import { toast } from 'sonner';
import QRCodeLib from 'qrcode';
import Link from 'next/link';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    ERPInput,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';

interface Employee {
    id: string;
    name: string;
    email: string;
    emailPersonal?: string;
    phone?: string;
    mobilePhone?: string;
    qrCode?: string;
}

export default function QRManagementPage() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [qrCodes, setQrCodes] = useState<Record<string, { checkin: string; checkout: string }>>({});
    const [networkIp, setNetworkIp] = useState<string | null>(null);
    const [generatingFor, setGeneratingFor] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchEmployees();
        fetchNetworkIp();
    }, []);

    const fetchNetworkIp = async () => {
        try {
            const res = await fetch('/api/network/ip');
            if (res.ok) {
                const { ip } = await res.json();
                if (ip && ip !== 'localhost' && ip !== '0.0.0.0' && !ip.startsWith('127.')) {
                    setNetworkIp(ip);
                }
            }
        } catch (error) {
            console.error('Erro ao detectar IP:', error);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await fetch('/api/hr/employees');
            if (res.ok) {
                const users = await res.json();
                setEmployees(users);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
            toast.error('Erro ao carregar funcionários');
        } finally {
            setLoading(false);
        }
    };

    const generateQRCodes = async (employee: Employee) => {
        setGeneratingFor(employee.id);
        const toastId = toast.loading(`Gerando QR para ${employee.name}...`);
        try {
            const res = await fetch(`/api/hr/employees/${employee.id}/qrcode`);

            if (!res.ok) {
                const error = await res.json();
                toast.error(error.error || 'Erro ao gerar QR Code', { id: toastId });
                return;
            }

            const { qrCodeCheckin, qrCodeCheckout } = await res.json();

            setQrCodes(prev => ({
                ...prev,
                [employee.id]: {
                    checkin: qrCodeCheckin,
                    checkout: qrCodeCheckout
                }
            }));

            toast.success('QR Codes gerados!', { id: toastId });
        } catch (error) {
            console.error('QR generation error:', error);
            toast.error('Erro crítico ao gerar QR Codes', { id: toastId });
        } finally {
            setGeneratingFor(null);
        }
    };

    const downloadQRCode = (employee: Employee, type: 'checkin' | 'checkout') => {
        const qrData = qrCodes[employee.id];
        if (!qrData) return;

        const image = type === 'checkin' ? qrData.checkin : qrData.checkout;
        const label = type === 'checkin' ? 'ENTRADA' : 'SAIDA';

        const link = document.createElement('a');
        link.href = image;
        link.download = `QR_${label}_${employee.name.replace(/ /g, '_')}.png`;
        link.click();
        toast.success(`Baixado: ${label}`);
    };

    const printBothQRCodes = (employee: Employee) => {
        const qrData = qrCodes[employee.id];
        if (!qrData) return;

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Cartão de Ponto QR - ${employee.name}</title>
                        <style>
                            @page { size: A4 portrait; margin: 1cm; }
                            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
                            .card { border: 2px solid #e2e8f0; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto; }
                            .header { text-align: center; border-bottom: 2px solid #005FB8; padding-bottom: 20px; margin-bottom: 30px; }
                            .header h1 { margin: 0; color: #005FB8; text-transform: uppercase; font-size: 20pt; }
                            .header p { margin: 5px 0 0 0; color: #64748b; font-size: 10pt; }
                            .qr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 20px; }
                            .qr-item { text-align: center; padding: 20px; border: 1px solid #f1f5f9; border-radius: 8px; }
                            .qr-item h3 { margin: 0 0 15px 0; font-size: 12pt; font-weight: 800; color: #334155; }
                            .qr-item img { width: 220px; height: 220px; border: 1px solid #e2e8f0; padding: 5px; }
                            .instruction { margin-top: 15px; font-size: 9pt; color: #94a3b8; font-style: italic; }
                            .footer { margin-top: 40px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 8pt; color: #cbd5e1; }
                        </style>
                    </head>
                    <body>
                        <div class="card">
                            <div class="header">
                                <h1>${employee.name}</h1>
                                <p>Identificação de Ponto Eletrônico (QR-ID)</p>
                            </div>
                            <div class="qr-grid">
                                <div class="qr-item">
                                    <h3>[ ENTRADA ]</h3>
                                    <img src="${qrData.checkin}" />
                                    <p class="instruction">Escanear no Início do Turno</p>
                                </div>
                                <div class="qr-item">
                                    <h3>[ SAÍDA ]</h3>
                                    <img src="${qrData.checkout}" />
                                    <p class="instruction">Escanear no Final do Turno</p>
                                </div>
                            </div>
                            <div class="footer">
                                Gerado pelo Sistema de Gestão em ${new Date().toLocaleString('pt-AO')}
                            </div>
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.print();
        }
    };

    const filteredEmployees = employees.filter(e =>
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                {/* Header */}
                <div className="flex justify-between items-center bg-white p-4 border border-[#C8D1D9] shadow-sm">
                    <div className="flex flex-col">
                        <Link href="/rh/ponto" className="flex items-center gap-2 group mb-1">
                            <ChevronLeft size={14} className="text-slate-400 group-hover:text-[#005FB8]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:text-[#005FB8]">Módulo de Assiduidade</span>
                        </Link>
                        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                            <QrCode size={24} className="text-[#005FB8]" /> Gestão de Identificadores QR
                        </h1>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Pesquisar colaborador..."
                                className="pl-10 pr-4 py-2 bg-slate-50 border border-[#C8D1D9] text-xs font-bold uppercase tracking-widest focus:outline-none focus:border-[#005FB8] w-64 shadow-inner"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <ActionButton label="Atualizar Lista" icon={RefreshCw} variant="secondary" onClick={fetchEmployees} />
                    </div>
                </div>

                {/* Technical Configuration (Server IP) */}
                <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                    <SectionHeader
                        title="Configuração de Rede"
                        subtitle="Defina o IP do servidor para que os terminais móveis consigam ler os QR Codes"
                    />
                    <div className="p-4 bg-[#f8fafc] border-b border-[#f1f5f9] flex items-center gap-4">
                        <div className="flex-1 max-w-md">
                            <div className="flex gap-1">
                                <div className="flex-1">
                                    <ERPInput
                                        value={networkIp || ''}
                                        onChange={e => setNetworkIp(e.target.value)}
                                        placeholder="Ex: 192.168.1.10"
                                        className="font-mono text-xs"
                                    />
                                </div>
                                <button
                                    onClick={fetchNetworkIp}
                                    className="px-3 bg-white border border-[#C8D1D9] text-slate-500 hover:text-[#005FB8] transition-colors shadow-sm"
                                    title="Auto-detectar IP"
                                >
                                    <Globe size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                            <Info size={14} className="text-slate-300" />
                            Este IP é incorporado no link do QR Code para comunicação direta com a API de ponto.
                        </div>
                    </div>
                </div>

                {/* Employee Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                    {loading ? (
                        Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="h-48 bg-white border border-[#C8D1D9] animate-pulse" />
                        ))
                    ) : filteredEmployees.length === 0 ? (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400 bg-white border border-[#C8D1D9] border-dashed">
                            Nenhum colaborador encontrado para esta pesquisa.
                        </div>
                    ) : (
                        filteredEmployees.map(employee => (
                            <div key={employee.id} className="bg-white border border-[#C8D1D9] shadow-sm hover:shadow-md transition-all flex flex-col p-5 relative group">
                                <div className="absolute top-0 right-0 w-1 h-full bg-slate-50 group-hover:bg-[#005FB8] transition-colors" />

                                {/* Info */}
                                <div className="flex flex-col gap-1 mb-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[8px] font-black uppercase tracking-widest text-[#005FB8] bg-blue-50 px-2 py-0.5 border border-blue-100">CÓD: {employee.id.substring(0, 8).toUpperCase()}</span>
                                        {qrCodes[employee.id] && <StatusBadge status="success" label="QR PRONTO" />}
                                    </div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight truncate mt-1">
                                        {employee.name}
                                    </h3>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                        <Mail size={12} className="text-slate-300" />
                                        <span className="truncate">{employee.email || employee.emailPersonal}</span>
                                    </div>
                                </div>

                                {/* QR Display area */}
                                <div className="flex-1 bg-slate-50 border border-[#f1f5f9] rounded-sm p-4 flex items-center justify-center mb-4 relative overflow-hidden">
                                    {qrCodes[employee.id] ? (
                                        <div className="grid grid-cols-2 gap-4 w-full">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="bg-white p-1 border border-emerald-100 shadow-sm relative">
                                                    <img src={qrCodes[employee.id].checkin} className="w-20 h-20" alt="IN" />
                                                    <div className="absolute -top-1 -left-1 bg-emerald-500 text-white p-1 rounded-full border border-white">
                                                        <LogIn size={8} />
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => downloadQRCode(employee, 'checkin')}
                                                    className="w-full text-[8px] font-black uppercase bg-white border border-emerald-200 text-emerald-600 py-1 hover:bg-emerald-50"
                                                >
                                                    Entrada
                                                </button>
                                            </div>
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="bg-white p-1 border border-blue-100 shadow-sm relative">
                                                    <img src={qrCodes[employee.id].checkout} className="w-20 h-20" alt="OUT" />
                                                    <div className="absolute -top-1 -left-1 bg-blue-500 text-white p-1 rounded-full border border-white">
                                                        <LogOut size={8} />
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => downloadQRCode(employee, 'checkout')}
                                                    className="w-full text-[8px] font-black uppercase bg-white border border-blue-200 text-blue-600 py-1 hover:bg-blue-50"
                                                >
                                                    Saída
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-3 text-slate-300 opacity-60">
                                            <QrCode size={48} strokeWidth={1} />
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">QR não gerado</span>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    {!qrCodes[employee.id] ? (
                                        <button
                                            onClick={() => generateQRCodes(employee)}
                                            disabled={generatingFor === employee.id}
                                            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#005FB8] transition-all disabled:opacity-50"
                                        >
                                            {generatingFor === employee.id ? <RefreshCw className="animate-spin" size={12} /> : <QrCode size={12} />}
                                            {generatingFor === employee.id ? 'Gerando...' : 'Gerar QR Codes'}
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => printBothQRCodes(employee)}
                                                className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#005FB8] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#004a8f] transition-all"
                                            >
                                                <Printer size={12} /> Imprimir
                                            </button>
                                            <button
                                                onClick={() => generateQRCodes(employee)}
                                                disabled={generatingFor === employee.id}
                                                className="w-10 flex items-center justify-center bg-slate-100 text-slate-500 border border-[#C8D1D9] hover:bg-white hover:text-[#005FB8] transition-all"
                                                title="Regerar"
                                            >
                                                <RefreshCw size={12} className={generatingFor === employee.id ? 'animate-spin' : ''} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
}
