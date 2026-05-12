'use client';

import { useState } from 'react';
import { ShoppingCart, Trash2, ArrowRight, User, Calendar, CreditCard, Banknote, Landmark, Layers, Percent, ChevronDown } from 'lucide-react';
import { CartItem, Client } from '@/types/pos';

interface POSCartProps {
    cart: CartItem[];
    clients: Client[];
    selectedClientId: string;
    setSelectedClientId: (id: string) => void;
    isQuickClient: boolean;
    setIsQuickClient: (v: boolean) => void;
    adHocClient: { name: string; nif: string; address: string };
    setAdHocClient: (data: any) => void;
    globalDiscountValue: string;
    setGlobalDiscountValue: (v: string) => void;
    setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
    updateItemQuantity: (id: string, qty: number) => void;
    removeFromCart: (id: string) => void;
    onOpenNumpad: (item: CartItem) => void;
    handleCheckout: (type: 'PROFORMA' | 'INVOICE' | 'RECEIPT') => void;
    total: number;
    paymentMethod: string;
    setPaymentMethod: (method: string) => void;
    onOpenInstallment: () => void;
    splitCash: number;
    setSplitCash: (val: number) => void;
    splitCard: number;
    setSplitCard: (val: number) => void;
    saleDate: string;
    setSaleDate: (date: string) => void;
}

export function POSCart({
    cart,
    clients,
    selectedClientId,
    setSelectedClientId,
    isQuickClient,
    setIsQuickClient,
    adHocClient,
    setAdHocClient,
    globalDiscountValue,
    setGlobalDiscountValue,
    setCart,
    updateItemQuantity,
    removeFromCart,
    onOpenNumpad,
    handleCheckout,
    total,
    paymentMethod,
    setPaymentMethod,
    onOpenInstallment,
    splitCash,
    setSplitCash,
    splitCard,
    setSplitCard,
    saleDate,
    setSaleDate
}: POSCartProps) {
    const [receivedAmount, setReceivedAmount] = useState<string>('');
    const change = (parseFloat(receivedAmount) || 0) - total;

    const paymentTabs = [
        { id: 'CASH', label: 'DINHEIRO', icon: Banknote },
        { id: 'CARD', label: 'TPA', icon: CreditCard },
        { id: 'TRANSFER', label: 'TRANSF.', icon: Landmark },
        { id: 'CREDIT', label: 'PARCELA', icon: Layers },
        { id: 'SPLIT', label: 'MISTO', icon: ArrowRight },
    ];

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', {
            style: 'currency',
            currency: 'AOA',
            maximumFractionDigits: 0
        }).format(val);
    };

    return (
        <aside className="w-full lg:w-[400px] h-full bg-white border-l border-[#c8d0d8] flex flex-col z-40 shrink-0 select-none">
            {/* Header: Sale Summary */}
            <div className="h-[60px] px-4 border-b border-[#c8d0d8] bg-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="flex items-center text-[#1e3a8a]">
                        <ShoppingCart size={18} strokeWidth={2.5} />
                    </div>
                    <h2 className="text-[14px] font-black text-slate-800 uppercase tracking-tighter leading-none">
                        RESUMO OPERACIONAL
                    </h2>
                </div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest border border-[#c8d0d8] px-2 py-1 leading-none bg-[#f4f6f9]">
                    TERMINAL 01
                </div>
            </div>

            {/* Context: Client & Date */}
            <div className="p-4 space-y-4 border-b border-[#c8d0d8] bg-white shrink-0">
                {/* Client Section */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-[#1f2937] uppercase tracking-widest flex items-center gap-1.5 leading-none">
                            <User size={12} className="text-[#1d4ed8]" strokeWidth={2.5} /> ENTIDADE / CLIENTE
                        </label>
                        <button
                            onClick={() => setIsQuickClient(!isQuickClient)}
                            className="text-[9px] font-bold text-[#1d4ed8] hover:underline uppercase tracking-tighter leading-none"
                        >
                            {isQuickClient ? 'MUDAR P/ FILTRO' : 'ENTRADA AVULSA'}
                        </button>
                    </div>

                    {!isQuickClient ? (
                        <div className="relative group">
                            <select
                                value={selectedClientId}
                                onChange={(e) => setSelectedClientId(e.target.value)}
                                className="w-full h-[38px] bg-white border border-[#c8d0d8] px-3 pr-8 text-[11px] font-bold text-slate-700 focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] outline-none transition-all appearance-none uppercase"
                            >
                                <option value="">CONSUMIDOR FINAL (PADRÃO)</option>
                                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#1d4ed8]">
                                <ChevronDown size={14} strokeWidth={2.5} />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                placeholder="NOME DO CLIENTE"
                                value={adHocClient.name}
                                onChange={e => setAdHocClient({ ...adHocClient, name: e.target.value })}
                                className="h-[38px] bg-white border border-[#c8d0d8] px-3 text-[11px] font-bold placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] outline-none uppercase"
                            />
                            <input
                                placeholder="NIF"
                                value={adHocClient.nif}
                                onChange={e => setAdHocClient({ ...adHocClient, nif: e.target.value })}
                                className="h-[38px] bg-white border border-[#c8d0d8] px-3 text-[11px] font-bold placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] outline-none uppercase"
                            />
                        </div>
                    )}
                </div>

                {/* Date Section */}
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-[#1f2937] uppercase tracking-widest flex items-center gap-1.5 leading-none">
                        <Calendar size={12} className="text-[#1d4ed8]" strokeWidth={2.5} /> DATA DE EMISSÃO
                    </label>
                    <input
                        type="date"
                        value={saleDate}
                        onChange={e => setSaleDate(e.target.value)}
                        className="w-full h-[38px] bg-white border border-[#c8d0d8] px-3 text-[11px] font-bold text-slate-700 focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] outline-none uppercase"
                    />
                </div>
            </div>

            {/* Items List (Scrollable) */}
            <div className="flex-1 overflow-y-auto bg-[#f8fafc] custom-scrollbar">
                {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300 p-8 text-center gap-3">
                        <Layers size={48} strokeWidth={1} />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">
                            AGUARDANDO INCLUSÃO <br /> DE ITENS NO TERMINAL
                        </span>
                    </div>
                ) : (
                    <table className="w-full border-collapse">
                        <thead className="sticky top-0 bg-white border-b border-[#c8d0d8] z-10">
                            <tr>
                                <th className="text-left py-2 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Produto / Descriminação</th>
                                <th className="text-center py-2 px-2 text-[9px] font-black text-slate-500 uppercase tracking-widest">Qtd</th>
                                <th className="text-right py-2 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {cart.map(item => (
                                <tr key={item.id} className="group hover:bg-white transition-colors">
                                    <td className="py-2.5 px-4">
                                        <div className="text-[11px] font-black text-[#1f2937] uppercase leading-tight line-clamp-2">{item.name}</div>
                                        <div className="text-[10px] font-bold text-slate-400 mt-0.5">{formatCurrency(item.price)}</div>
                                    </td>
                                    <td className="py-2.5 px-2">
                                        <div className="flex items-center justify-center gap-1.5 bg-slate-50 p-1 border border-[#c8d0d8]">
                                            <button
                                                onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                                                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-red-600 font-bold leading-none"
                                            >-</button>
                                            <span className="text-[11px] font-black text-slate-900 w-5 text-center leading-none">{item.quantity}</span>
                                            <button
                                                onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                                                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-emerald-600 font-bold leading-none"
                                            >+</button>
                                        </div>
                                    </td>
                                    <td className="py-2.5 px-4 text-right">
                                        <div className="text-[11px] font-black text-[#1f2937] leading-none mb-1">
                                            {formatCurrency((item.price * item.quantity) * (1 - (item.discount || 0) / 100))}
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="text-[9px] font-black text-red-500 uppercase tracking-widest hover:underline"
                                        >
                                            REMOVER
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Billing Footer */}
            <div className="p-4 bg-white border-t border-[#c8d0d8] space-y-4 shadow-[0_-5px_15px_rgba(0,0,0,0.03)] shrink-0">
                {/* Global Discount */}
                {cart.length > 0 && (
                    <div className="flex items-center gap-3">
                        <div className="flex-1 relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                <Percent size={14} />
                            </div>
                            <input
                                type="number"
                                value={globalDiscountValue}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setGlobalDiscountValue(val);
                                    const numVal = parseFloat(val) || 0;
                                    const grossTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
                                    if (grossTotal > 0) {
                                        const pct = (numVal / grossTotal) * 100;
                                        setCart(prev => prev.map(item => ({ ...item, discount: pct })));
                                    }
                                }}
                                placeholder="DESCONTO GLOBAL (AOA)"
                                className="w-full h-[38px] bg-white border border-[#c8d0d8] pl-9 pr-3 text-[11px] font-bold placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] outline-none transition-all uppercase"
                            />
                        </div>
                    </div>
                )}

                {/* Payment Methods */}
                <div className="flex flex-wrap gap-1">
                    {paymentTabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                if (tab.id === 'CREDIT') onOpenInstallment();
                                else setPaymentMethod(tab.id);
                            }}
                            className={`
                                flex-1 flex flex-col items-center justify-center py-[6px] px-1 border transition-colors
                                ${paymentMethod === tab.id
                                    ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                                    : 'bg-white border-[#c8d0d8] text-slate-500 hover:bg-slate-50 hover:text-slate-700'}
                            `}
                        >
                            <tab.icon size={14} strokeWidth={paymentMethod === tab.id ? 2.5 : 2} />
                            <span className="text-[8px] font-black uppercase tracking-widest mt-1 opacity-90">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Split Context */}
                {paymentMethod === 'SPLIT' && (
                    <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-[#c8d0d8]">
                        <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">DINHEIRO</span>
                            <input
                                type="number"
                                value={splitCash}
                                onChange={e => setSplitCash(parseFloat(e.target.value) || 0)}
                                className="w-full h-9 bg-white border border-[#c8d0d8] px-2 text-xs font-black text-slate-800 outline-none"
                            />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">MULTICAIXA</span>
                            <input
                                type="number"
                                value={splitCard}
                                onChange={e => setSplitCard(parseFloat(e.target.value) || 0)}
                                className="w-full h-9 bg-white border border-[#c8d0d8] px-2 text-xs font-black text-slate-800 outline-none"
                            />
                        </div>
                    </div>
                )}

                {/* Change Context */}
                {paymentMethod === 'CASH' && (
                    <div className="flex items-center gap-3">
                        <div className="flex-1 border border-[#c8d0d8] bg-white p-2">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block leading-none mb-1">RECEBIDO</span>
                            <input
                                type="number"
                                value={receivedAmount}
                                onChange={e => setReceivedAmount(e.target.value)}
                                className="w-full bg-transparent text-[16px] font-black text-slate-800 outline-none placeholder:text-slate-300"
                                placeholder="0.00"
                                autoFocus
                            />
                        </div>
                        <div className="flex-1 border border-[#c8d0d8] bg-slate-50 p-2 text-right flex flex-col justify-end">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block leading-none mb-1">TROCO</span>
                            <div className={`text-[16px] font-black uppercase leading-none ${change > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                                {formatCurrency(Math.max(0, change))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Totals & Checkout */}
                <div className="space-y-3">
                    <div className="flex items-end justify-between bg-[#f4f6f9] p-3 border border-[#c8d0d8]">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">TOTAL LIQUIDÁVEL</span>
                            </div>
                            <div className="text-[28px] font-black text-[#1d4ed8] tracking-tighter flex items-baseline gap-1 leading-none">
                                {new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(total)}
                                <span className="text-[12px] text-[#1d4ed8] opacity-80">Kz</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none block mb-1">ITENS</span>
                            <span className="text-[14px] font-black text-slate-800 leading-none">{cart.reduce((a, b) => a + b.quantity, 0)}</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => handleCheckout('PROFORMA')}
                            className="flex-1 h-[44px] border border-[#c8d0d8] bg-white text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 hover:text-slate-800 transition-colors"
                        >
                            PROFORMA
                        </button>
                        <button
                            onClick={() => handleCheckout('INVOICE')}
                            className="flex-[2] h-[44px] bg-[#1d4ed8] text-white text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#1e40af] transition-colors"
                        >
                            FINALIZAR <ArrowRight size={16} strokeWidth={2.5} />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
