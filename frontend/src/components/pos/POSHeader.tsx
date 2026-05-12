'use client';

import {
    ScanBarcode, Asterisk, Package, LogOut, Printer,
    FileText, Lock, ArrowLeft, Monitor, User, Shirt
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface POSHeaderProps {
    scannerActive: boolean;
    onOpenCustomItem: () => void;
    onOpenService: () => void;
    onOpenProduct: () => void;
    onOpenClient: () => void;
    onOpenInvoices?: () => void;
    onOpenProformas?: () => void;
}

export function POSHeader({
    scannerActive,
    onOpenCustomItem,
    onOpenService,
    onOpenProduct,
    onOpenClient,
    onOpenInvoices,
    onOpenProformas
}: POSHeaderProps) {
    const router = useRouter();

    return (
        <header className="h-[60px] border-b border-[#c8d0d8] bg-white flex items-center justify-between px-4 z-50 shrink-0 select-none">
            {/* Left: Branding & Status */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-1.5 hover:bg-slate-50 transition-colors text-slate-500 rounded-none border border-transparent hover:border-[#c8d0d8]"
                >
                    <ArrowLeft size={16} strokeWidth={2.5} />
                </button>

                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center text-[#1e3a8a]">
                            <Monitor size={18} strokeWidth={2.5} />
                        </div>
                        <h1 className="text-[14px] font-black text-slate-800 uppercase tracking-tighter leading-none">
                            PONTO DE VENDA <span className="text-[#1d4ed8]">(POS)</span>
                        </h1>
                    </div>
                    {scannerActive && (
                        <div className="mt-0.5 flex items-center gap-1.5 antialiased">
                            <div className="w-2 h-2 bg-emerald-500 rounded-sm" />
                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">SCANNER OPERACIONAL</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Quick Actions */}
            <div className="flex items-center gap-3 h-full py-2">
                <nav className="flex items-center gap-1 h-full">
                    <ActionButton
                        icon={Asterisk}
                        label="DIVERSO"
                        onClick={onOpenCustomItem}
                        variant="pink"
                    />
                    <ActionButton
                        icon={Package}
                        label="SERVIÇO"
                        onClick={onOpenService}
                        variant="sky"
                    />
                    <ActionButton
                        icon={Shirt}
                        label="PRODUTO"
                        onClick={onOpenProduct}
                        variant="purple"
                    />
                    <ActionButton
                        icon={User}
                        label="CLIENTE"
                        onClick={onOpenClient}
                        variant="amber"
                    />
                    <ActionButton
                        icon={FileText}
                        label="ORÇAMENTOS"
                        onClick={onOpenProformas}
                        variant="indigo"
                    />
                    <ActionButton
                        icon={Lock}
                        label="FECHAR CAIXA"
                        onClick={() => router.push('/financeiro/fecho')}
                        variant="danger"
                    />
                </nav>

                <div className="flex items-center gap-2 border-l border-[#c8d0d8] pl-3 h-full">
                    <button
                        onClick={onOpenInvoices}
                        className="w-9 h-9 flex items-center justify-center bg-white border border-[#c8d0d8] text-slate-500 hover:bg-slate-50 transition-colors"
                        title="Reimprimir Documento"
                    >
                        <Printer size={16} strokeWidth={2.5} />
                    </button>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="w-9 h-9 flex items-center justify-center bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                        title="Sair do Terminal"
                    >
                        <LogOut size={16} strokeWidth={2.5} />
                    </button>
                </div>
            </div>
        </header>
    );
}

interface ActionButtonProps {
    icon: any;
    label: string;
    onClick?: () => void;
    variant: 'pink' | 'sky' | 'purple' | 'amber' | 'indigo' | 'danger';
}

function ActionButton({ icon: Icon, label, onClick, variant }: ActionButtonProps) {
    const variants = {
        pink: "text-pink-600 hover:text-pink-700",
        sky: "text-[#0ea5e9] hover:text-sky-600",
        purple: "text-purple-600 hover:text-purple-700",
        amber: "text-amber-600 hover:text-amber-700",
        indigo: "text-indigo-600 hover:text-indigo-700",
        danger: "text-red-600 hover:text-red-700"
    };

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-1.5 px-2 py-1 text-[10px] font-black tracking-widest transition-colors ${variants[variant]}`}
        >
            <Icon size={12} strokeWidth={3} />
            <span>{label}</span>
        </button>
    );
}
