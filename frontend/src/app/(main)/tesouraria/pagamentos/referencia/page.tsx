'use client';

import React, { useState, useEffect } from 'react';
import {
    CreditCard,
    FileText,
    Landmark,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Building2,
    ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

interface BankAccount {
    id: string;
    name: string;
    balance: number;
    currency: string;
}

export default function ReferencePaymentPage() {
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);

    // Form State
    const [entityCode, setEntityCode] = useState('');
    const [reference, setReference] = useState('');
    const [amount, setAmount] = useState<number>(0);
    const [description, setDescription] = useState('Pagamento ao Estado - AGT/INSS');
    const [selectedAccount, setSelectedAccount] = useState('');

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

    const handlePayment = async () => {
        if (!entityCode || !reference || amount <= 0 || !selectedAccount) {
            toast.warning('Preencha os campos Entidade, Referência, Banco e informe um Valor válido.');
            return;
        }

        const confirmPay = window.confirm(`Confirma o pagamento da Referência ${reference} (Ent: ${entityCode}) no valor de ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(amount)}?`);
        if (!confirmPay) return;

        setIsProcessing(true);
        try {
            const res = await fetch('/api/treasury/payments/reference', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    entityCode,
                    reference,
                    amount,
                    description,
                    bankAccountId: selectedAccount
                })
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Pagamento processado e deduzido da conta com sucesso!');
                setEntityCode('');
                setReference('');
                setAmount(0);
                setDescription('Pagamento ao Estado - AGT/INSS');
                fetchBankAccounts(); // Refresh balances
            } else {
                toast.error(data.error || 'Erro a processar pagamento.');
            }
        } catch (error) {
            toast.error('Falha na comunicação.');
        } finally {
            setIsProcessing(false);
        }
    };

    const selectedAccountData = bankAccounts.find(ba => ba.id === selectedAccount);
    const disableButton = isProcessing || !entityCode || !reference || amount <= 0 || !selectedAccount || (selectedAccountData && amount > selectedAccountData.balance);

    return (
        <div style={{ padding: '2rem', minHeight: '100vh', background: '#020617' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.8rem', borderRadius: '16px', color: '#38bdf8' }}>
                            <CreditCard size={28} />
                        </div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'white' }}>Pagamento por Referência</h1>
                    </div>
                    <p style={{ color: '#64748b' }}>Regularize pagamentos ao Estado, INSS, Água, Energia e outros serviços.</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 1.5fr', gap: '2rem' }}>

                {/* Visual Preview / Instruction Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', borderRadius: '32px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden', padding: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <Building2 size={24} color="#94a3b8" />
                            <h2 style={{ color: 'white', fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>Entidades Externas</h2>
                        </div>

                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                            Insira os dados gerados pela Administração Geral Tributária (AGT), Instituto Nacional de Segurança Social (INSS), ou serviços análogos (EPAL, ENDE) para validar e concluir o pagamento sem sair do sistema.
                        </p>

                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', display: 'grid', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Entidade</span>
                                <span style={{ color: 'white', fontWeight: '600', fontFamily: 'monospace', fontSize: '1rem' }}>{entityCode || '-----'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Referência</span>
                                <span style={{ color: 'white', fontWeight: '600', fontFamily: 'monospace', fontSize: '1rem', letterSpacing: '2px' }}>{reference || '---------'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Montante</span>
                                <span style={{ color: '#10b981', fontWeight: '800', fontSize: '1.2rem' }}>
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(amount)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Active Bank Balances Preview */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '2rem' }}>
                        <h3 style={{ color: '#94a3b8', fontSize: '1rem', fontWeight: '600', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Landmark size={18} /> Saldo Disponível (Conta Selecionada)
                        </h3>
                        {selectedAccountData ? (
                            <div>
                                <h2 style={{ color: 'white', fontSize: '2rem', fontWeight: '900', margin: '0 0 0.5rem 0' }}>
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(selectedAccountData.balance)}
                                </h2>
                                <p style={{ color: amount > selectedAccountData.balance ? '#ef4444' : '#10b981', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '600' }}>
                                    {amount > selectedAccountData.balance ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                                    {amount > selectedAccountData.balance ? 'Insuficiente para a transação atual' : 'Pronto para débito.'}
                                </p>
                            </div>
                        ) : (
                            <p style={{ color: '#64748b' }}>{loading ? 'A carregar saldos...' : 'Nenhum banco selecionado.'}</p>
                        )}
                    </div>
                </div>

                {/* Form Panel */}
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', borderRadius: '32px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '2rem', flex: 1 }}>
                        <h2 style={{ color: 'white', fontSize: '1.2rem', fontWeight: '800', margin: '0 0 2rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FileText size={20} color="#38bdf8" /> Emitir Ordem de Pagamento
                        </h2>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Entidade (Nº)</label>
                                    <input
                                        type="number"
                                        placeholder="00000"
                                        value={entityCode}
                                        onChange={(e) => setEntityCode(e.target.value)}
                                        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: 'white', fontSize: '1.1rem', outline: 'none', fontFamily: 'monospace' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Referência (Nº)</label>
                                    <input
                                        type="text"
                                        placeholder="000 000 000"
                                        value={reference}
                                        onChange={(e) => {
                                            // Auto space reference for readability
                                            const val = e.target.value.replace(/\D/g, '').slice(0, 9);
                                            const formatted = val.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
                                            setReference(formatted);
                                        }}
                                        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: 'white', fontSize: '1.1rem', outline: 'none', fontFamily: 'monospace', letterSpacing: '1px' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Montante a Liquidar (AOA)</label>
                                <input
                                    type="number"
                                    value={amount === 0 ? '' : amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    placeholder="0.00"
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: '#10b981', fontSize: '1.2rem', fontWeight: '800', outline: 'none' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Descrição Interna (Classificação)</label>
                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Ex: Liquidação IVA 3º Trimestre"
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: 'white', outline: 'none' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Débito da Conta (Origem dos Fundos)</label>
                                <select
                                    value={selectedAccount}
                                    onChange={(e) => setSelectedAccount(e.target.value)}
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px', color: 'white', fontSize: '1rem', outline: 'none', appearance: 'none' }}
                                >
                                    {bankAccounts.length === 0 ? (
                                        <option value="" style={{ background: '#0f172a' }}>Sem contas registadas</option>
                                    ) : (
                                        bankAccounts.map(b => (
                                            <option key={b.id} value={b.id} style={{ background: '#0f172a' }}>
                                                {b.name} ({b.currency})
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={{ padding: '2rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <button
                            onClick={handlePayment}
                            disabled={disableButton}
                            style={{
                                width: '100%',
                                background: disableButton ? 'rgba(56, 189, 248, 0.2)' : 'linear-gradient(to right, #38bdf8, #0ea5e9)',
                                color: disableButton ? '#64748b' : '#020617',
                                padding: '1.2rem',
                                borderRadius: '16px',
                                border: 'none',
                                cursor: disableButton ? 'not-allowed' : 'pointer',
                                fontWeight: '900',
                                fontSize: '1.1rem',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '0.8rem',
                                transition: 'all 0.2s'
                            }}>
                            {isProcessing ? 'A Processar Pagamento Bancário...' : 'Confirmar e Submeter Operação'}
                            {!isProcessing && <ArrowRight size={20} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
