'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Coins, Landmark, RefreshCw, Wallet,
    ArrowUpRight, ArrowDownRight, ArrowRight,
    Search, CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { ContextHeader } from '@/components/ui/ERPPageWrapper';

interface BankAccount {
    id: string;
    name: string;
    balance: number;
    currency: string;
}

export default function ManualTransactionPage() {
    const router = useRouter();
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);

    // Form State
    const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
    const [amount, setAmount] = useState<number>(0);
    const [category, setCategory] = useState('AJUSTE_CAIXA');
    const [description, setDescription] = useState('');
    const [selectedAccount, setSelectedAccount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'BANK_TRANSFER' | 'MULTICAIXA'>('CASH');

    const [isProcessing, setIsProcessing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBankAccounts();
    }, []);

    const fetchBankAccounts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/accounts');
            if (res.ok) {
                const data = await res.json();
                setBankAccounts(data);
                if (data.length > 0) setSelectedAccount(data[0].id);
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!amount || amount <= 0 || !category || !description || !selectedAccount) {
            toast.warning('Preencha os campos obrigatórios e informe um valor válido.');
            return;
        }

        const opName = type === 'INCOME' ? 'Receita / Entrada' : 'Saída / Pagamento';
        const confirmPay = window.confirm(`Confirma o lançamento de ${opName} no valor de ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(amount)}?`);
        if (!confirmPay) return;

        setIsProcessing(true);
        try {
            const res = await fetch('/api/treasury/payments/manual', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type, amount, category, description,
                    bankAccountId: selectedAccount, paymentMethod
                })
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message || 'Lançamento registado com sucesso!');
                setAmount(0);
                setDescription('');
                fetchBankAccounts();
                router.push('/tesouraria/movimentos');
            } else {
                toast.error(data.error || 'Erro a processar lançamento.');
            }
        } catch (error) {
            toast.error('Falha na comunicação.');
        } finally {
            setIsProcessing(false);
        }
    };

    const selectedAccountData = bankAccounts.find(ba => ba.id === selectedAccount);
    const disableButton = isProcessing || amount <= 0 || !description || !selectedAccount || (type === 'EXPENSE' && selectedAccountData && amount > selectedAccountData.balance);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            <ContextHeader
                icon={RefreshCw}
                title="Lançamentos e Diversos"
                subtitle="Movimentos avulsos, reforços de caixa ou pagamentos pontuais s/ fatura"
                breadcrumb={['Finanças', 'Tesouraria', 'Pagamentos', 'Diversos']}
                statusText="Ready"
                statusOk={true}
                onRefresh={fetchBankAccounts}
                loading={loading}
            />

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6">

                    {/* Left Column: Balances & Info */}
                    <div className="flex flex-col gap-6">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-6">
                            <div className="flex items-center gap-2 text-slate-500 font-bold mb-4 uppercase text-[10px] tracking-widest">
                                <Landmark size={14} /> Saldo de {selectedAccountData ? selectedAccountData.name : 'Caixa Atual'}
                            </div>

                            {selectedAccountData ? (
                                <div>
                                    <div className="text-3xl font-black text-[#003366] mb-1 font-mono tracking-tighter">
                                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(selectedAccountData.balance)}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                                        Fundo Disponível (AOA)
                                    </div>
                                </div>
                            ) : (
                                <div className="text-slate-400 text-sm font-medium">
                                    {loading ? 'Consultando saldos...' : 'Conta Indisponível'}
                                </div>
                            )}
                        </div>

                        <div className="bg-[#eef2f6] border border-[#C8D1D9] p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-3 text-[#003366] font-bold text-xs uppercase tracking-widest">
                                <Wallet size={16} /> Tipos Suportados
                            </div>
                            <ul className="text-slate-600 text-[11px] font-medium leading-relaxed list-disc list-inside space-y-1">
                                <li>Reforços de Caixa e Suprimentos</li>
                                <li>Liquidação Impostos Diretos</li>
                                <li>Ajustes de Inventário / Quebras</li>
                                <li>Adiantamentos Extras a Funcionários</li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: Transaction Form */}
                    <div className="bg-white border border-[#C8D1D9] shadow-sm flex flex-col">
                        <div className="p-6 flex flex-col gap-6 flex-1">

                            {/* Tabs Entrada/Saida */}
                            <div className="flex border border-[#C8D1D9] rounded-sm overflow-hidden h-12">
                                <button
                                    onClick={() => setType('EXPENSE')}
                                    className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors ${type === 'EXPENSE' ? 'bg-orange-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'} border-r border-[#C8D1D9]`}
                                >
                                    <ArrowDownRight size={16} /> Saída (Despesa)
                                </button>
                                <button
                                    onClick={() => setType('INCOME')}
                                    className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors ${type === 'INCOME' ? 'bg-emerald-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                                >
                                    <ArrowUpRight size={16} /> Entrada (Receita)
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Montante MZN/AOA</label>
                                    <div className="relative">
                                        <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-black ${type === 'EXPENSE' ? 'text-orange-500' : 'text-emerald-500'}`}>AOA</span>
                                        <input
                                            type="number"
                                            value={amount === 0 ? '' : amount}
                                            onChange={(e) => setAmount(Number(e.target.value))}
                                            placeholder="0.00"
                                            className={`w-full h-12 border rounded-sm pl-14 pr-4 text-lg font-black font-mono focus:outline-none transition-colors ${type === 'EXPENSE' ? 'border-orange-200 focus:border-orange-500 text-orange-600' : 'border-emerald-200 focus:border-emerald-500 text-emerald-600'} bg-white shadow-inner placeholder:text-slate-300`}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Categoria Analítica</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full h-12 border border-[#C8D1D9] rounded-sm px-4 text-xs font-bold text-[#003366] focus:outline-none focus:border-[#003366] bg-white transition-colors"
                                    >
                                        {type === 'EXPENSE' ? (
                                            <>
                                                <option value="AJUSTE_CAIXA">Ajuste de Caixa (Quebra)</option>
                                                <option value="IMPOSTOS_E_TAXAS">Impostos e Taxas</option>
                                                <option value="PESSOAL">Adiantamentos / Pessoal</option>
                                                <option value="DIVERSOS">Despesas Diversas / Consumíveis</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="REFORCO_CAIXA">Reforço de Caixa</option>
                                                <option value="DIVERSOS">Receitas Diversas</option>
                                            </>
                                        )}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Descrição Breve / Motivo</label>
                                    <input
                                        type="text"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Justificação ou Entidade Respetiva..."
                                        className="w-full h-12 border border-[#C8D1D9] rounded-sm px-4 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#003366] transition-colors"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Conta a Movimentar</label>
                                    <select
                                        value={selectedAccount}
                                        onChange={(e) => setSelectedAccount(e.target.value)}
                                        className="w-full h-12 border border-[#C8D1D9] rounded-sm px-4 text-xs font-bold text-[#003366] focus:outline-none focus:border-[#003366] bg-white transition-colors"
                                    >
                                        {bankAccounts.length === 0 ? (
                                            <option value="">Sem contas registada...</option>
                                        ) : (
                                            bankAccounts.map(b => (
                                                <option key={b.id} value={b.id}>
                                                    {b.name} ({b.currency})
                                                </option>
                                            ))
                                        )}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Meio de Transação</label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                                        className="w-full h-12 border border-[#C8D1D9] rounded-sm px-4 text-xs font-bold text-[#003366] focus:outline-none focus:border-[#003366] bg-white transition-colors"
                                    >
                                        <option value="CASH">CASH - Caixa / Numerário</option>
                                        <option value="BANK_TRANSFER">TRF - Transferência Bancária</option>
                                        <option value="MULTICAIXA">TPA - Multicaixa local</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Action Footer */}
                        <div className="bg-slate-50 border-t border-[#C8D1D9] p-4 flex justify-end">
                            <button
                                onClick={handleSubmit}
                                disabled={disableButton}
                                className={`h-10 px-8 flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest rounded-sm transition-all shadow-sm ${disableButton ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : (type === 'EXPENSE' ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white')}`}
                            >
                                {isProcessing ? 'A processar...' : (type === 'EXPENSE' ? 'Confirmar Débito' : 'Confirmar Crédito')}
                                {!isProcessing && <CheckCircle2 size={16} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
