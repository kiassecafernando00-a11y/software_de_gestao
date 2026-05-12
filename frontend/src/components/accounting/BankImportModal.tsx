'use client';

import React, { useState, useEffect } from 'react';
import {
    X,
    Upload,
    Download,
    FileSpreadsheet,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    Search,
    CreditCard
} from 'lucide-react';
import { toast } from 'sonner';

interface BankImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
}

export const BankImportModal = ({ isOpen, onClose, onSave }: BankImportModalProps) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [bankAccounts, setBankAccounts] = useState<any[]>([]);
    const [selectedAccount, setSelectedAccount] = useState('');
    const [fileData, setFileData] = useState<any[]>([]);
    const [mapping, setMapping] = useState<Record<string, string>>({});

    useEffect(() => {
        if (isOpen) {
            fetchBankAccounts();
            setStep(1);
        }
    }, [isOpen]);

    const fetchBankAccounts = async () => {
        try {
            const res = await fetch('/api/bank-accounts');
            if (res.ok) {
                const data = await res.json();
                setBankAccounts(data);
            }
        } catch (error) {
            console.error('Error fetching bank accounts:', error);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLoading(true);
        // Simulate file parsing
        setTimeout(() => {
            const mockData = [
                { id: 1, date: '2025-02-15', description: 'PAGAMENTO FACTURA 2024/10', amount: -25000, reference: 'REF-001' },
                { id: 2, date: '2025-02-18', description: 'TRANSFERENCIA RECEBIDA CLIENTE X', amount: 150000, reference: 'REF-002' },
                { id: 3, date: '2025-02-20', description: 'PAGAMENTO MULTICAIXA COMBUSTIVEL', amount: -12000, reference: 'REF-003' },
            ];
            setFileData(mockData);
            setStep(2);
            setLoading(false);
            toast.success('Extrato lido com sucesso! 3 movimentos encontrados.');
        }, 1500);
    };

    const handleConfirm = async () => {
        setLoading(true);
        try {
            // Transform mock file data to journal entry format
            const entryData = {
                date: new Date().toISOString(),
                description: `Importação Extrato - ${bankAccounts.find(a => a.id === selectedAccount)?.name || 'Banco'}`,
                lines: fileData.map(item => ({
                    accountId: item.amount > 0 ? 'FIXME_CLIENT_ACC' : 'FIXME_EXPENSE_ACC', // Needs real mapping logic
                    description: item.description,
                    debit: item.amount > 0 ? item.amount : 0,
                    credit: item.amount < 0 ? Math.abs(item.amount) : 0
                }))
            };
            await onSave(entryData);
            onClose();
        } catch (error) {
            toast.error('Erro ao processar importação');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
        }}>
            <div style={{
                background: '#0f172a',
                width: '100%',
                maxWidth: '800px',
                maxHeight: '85vh',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.8rem', borderRadius: '12px', color: '#38bdf8' }}>
                            <FileSpreadsheet size={24} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>Importação de Extrato</h2>
                            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Sincronizar movimentos bancários com diário</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: '#94a3b8', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Stepper */}
                <div style={{ display: 'flex', padding: '1rem 2rem', gap: '2rem', background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    {[1, 2, 3].map(s => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: step >= s ? 1 : 0.3 }}>
                            <div style={{
                                width: '24px', height: '24px', borderRadius: '50%',
                                background: step > s ? '#10b981' : (step === s ? '#38bdf8' : '#64748b'),
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.7rem', fontWeight: '800', color: 'white'
                            }}>
                                {step > s ? <CheckCircle2 size={14} /> : s}
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: step === s ? 'white' : '#64748b' }}>
                                {s === 1 ? 'Configuração' : (s === 2 ? 'Mapeamento' : 'Confirmação')}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Content */}
                <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                    {step === 1 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div>
                                <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.8rem', display: 'block', textTransform: 'uppercase' }}>Selecione a Conta Bancária</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                                    {bankAccounts.map(account => (
                                        <button
                                            key={account.id}
                                            onClick={() => setSelectedAccount(account.id)}
                                            style={{
                                                padding: '1.5rem',
                                                borderRadius: '20px',
                                                background: selectedAccount === account.id ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                                                border: `2px solid ${selectedAccount === account.id ? '#38bdf8' : 'rgba(255, 255, 255, 0.05)'}`,
                                                textAlign: 'left',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '1rem'
                                            }}
                                        >
                                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.8rem', borderRadius: '12px' }}>
                                                <CreditCard size={20} color={selectedAccount === account.id ? '#38bdf8' : '#64748b'} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '800', color: selectedAccount === account.id ? 'white' : '#94a3b8' }}>{account.name}</div>
                                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{account.bankName} - {account.accountNumber}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{
                                padding: '3rem',
                                border: '2px dashed rgba(255, 255, 255, 0.1)',
                                borderRadius: '24px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '1.5rem',
                                background: 'rgba(255, 255, 255, 0.01)',
                                cursor: selectedAccount ? 'pointer' : 'not-allowed',
                                opacity: selectedAccount ? 1 : 0.5,
                                position: 'relative'
                            }}>
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    disabled={!selectedAccount}
                                    onChange={handleFileUpload}
                                    style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                                />
                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '1.5rem', borderRadius: '50%', color: '#3b82f6' }}>
                                    <Upload size={32} />
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Upload de Extrato</h4>
                                    <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Arraste ou clique para selecionar ficheiro CSV ou Excel</p>
                                </div>
                                <div style={{ padding: '0.5rem 1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '10px', fontSize: '0.7rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <AlertCircle size={14} /> Recomenda-se formato padrão bancário (Data, Descrição, Valor)
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                                        <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '800' }}>DATA</th>
                                        <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '800' }}>DESCRIÇÃO</th>
                                        <th style={{ textAlign: 'right', padding: '1rem', color: '#64748b', fontWeight: '800' }}>VALOR (AOA)</th>
                                        <th style={{ textAlign: 'left', padding: '1rem', color: '#64748b', fontWeight: '800' }}>CONTA DESTINO</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fileData.map((row, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                            <td style={{ padding: '1rem', color: '#94a3b8' }}>{row.date}</td>
                                            <td style={{ padding: '1rem', color: 'white', fontWeight: '600' }}>{row.description}</td>
                                            <td style={{ padding: '1rem', textAlign: 'right', color: row.amount > 0 ? '#10b981' : '#ef4444', fontWeight: '800' }}>
                                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(row.amount)}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <select style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white', padding: '0.4rem', borderRadius: '8px', fontSize: '0.75rem', width: '100%' }}>
                                                    <option>Auto-Detetado...</option>
                                                    <option>7.1.1 Vendas</option>
                                                    <option>6.2.1 Compras</option>
                                                    <option>3.1.2 Clientes</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{ padding: '1.5rem 2rem', background: 'rgba(255, 255, 255, 0.02)', borderTop: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button onClick={onClose} style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontWeight: '700', cursor: 'pointer' }}>CANCELAR</button>
                    {step === 2 && (
                        <>
                            <button onClick={() => setStep(1)} style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: 'white', fontWeight: '700', cursor: 'pointer' }}>VOLTAR</button>
                            <button
                                onClick={handleConfirm}
                                disabled={loading}
                                style={{
                                    padding: '0.8rem 2rem', borderRadius: '12px', background: '#38bdf8', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '0.6rem', opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'A PROCESSAR...' : 'CONFIRMAR LANÇAMENTOS'} <ChevronRight size={18} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
