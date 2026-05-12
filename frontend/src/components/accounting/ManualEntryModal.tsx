'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, FileText, Calendar, Hash, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

interface Account {
    id: string;
    code: string;
    name: string;
}

interface CostCenter {
    id: string;
    code: string;
    name: string;
}

interface JournalLine {
    id: string;
    accountId: string;
    costCenterId?: string;
    description: string;
    debit: number;
    credit: number;
}

interface ManualEntryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
}

export const ManualEntryModal = ({ isOpen, onClose, onSave }: ManualEntryModalProps) => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [loading, setLoading] = useState(false);

    const [header, setHeader] = useState({
        date: new Date().toISOString().split('T')[0],
        description: '',
        reference: '',
        journal: 'GERAL'
    });

    const [lines, setLines] = useState<JournalLine[]>([
        { id: Math.random().toString(), accountId: '', description: '', debit: 0, credit: 0 },
        { id: Math.random().toString(), accountId: '', description: '', debit: 0, credit: 0 }
    ]);

    useEffect(() => {
        if (isOpen) {
            fetchData();
        }
    }, [isOpen]);

    const fetchData = async () => {
        try {
            const [accRes, ccRes] = await Promise.all([
                fetch('/api/accounting/chart'),
                fetch('/api/accounting/cost-centers')
            ]);
            if (accRes.ok) setAccounts(await accRes.json());
            if (ccRes.ok) setCostCenters(await ccRes.json());
        } catch (error) {
            console.error('Error fetching accounting data:', error);
        }
    };

    const addLine = () => {
        setLines([...lines, {
            id: Math.random().toString(),
            accountId: '',
            description: header.description,
            debit: 0,
            credit: 0
        }]);
    };

    const removeLine = (id: string) => {
        if (lines.length <= 2) return;
        setLines(lines.filter(l => l.id !== id));
    };

    const updateLine = (id: string, field: keyof JournalLine, value: any) => {
        let newLines = [...lines];
        const lineIndex = newLines.findIndex(l => l.id === id);

        if (lineIndex !== -1) {
            newLines[lineIndex] = { ...newLines[lineIndex], [field]: value };

            // SMART DEFAULT EXPERIMENTAL: Auto-Balanceamento
            // Se estou a editar Débito ou Crédito e existe uma PRÓXIMA linha virgem (zero/zero), injetamos a diferença lá.
            if ((field === 'debit' || field === 'credit') && Number(value) > 0) {
                const currentTotalDebit = newLines.reduce((acc, curr) => acc + (curr.debit || 0), 0);
                const currentTotalCredit = newLines.reduce((acc, curr) => acc + (curr.credit || 0), 0);
                const diff = currentTotalDebit - currentTotalCredit;

                // Se o balanço não for zero (diff != 0) e existir a próxima linha
                if (diff !== 0 && lineIndex + 1 < newLines.length) {
                    const nextLine = newLines[lineIndex + 1];
                    // Só injetamos se a próxima linha estiver "limpa" (ambos a 0)
                    if ((nextLine.debit || 0) === 0 && (nextLine.credit || 0) === 0) {
                        if (diff > 0) {
                            newLines[lineIndex + 1].credit = diff; // Sobra Débito? Então a próxima leva Crédito
                        } else {
                            newLines[lineIndex + 1].debit = Math.abs(diff); // Sobra Crédito? A próxima leva Débito
                        }
                    }
                }
            }
        }

        setLines(newLines);
    };

    const totalDebit = lines.reduce((acc, curr) => acc + (curr.debit || 0), 0);
    const totalCredit = lines.reduce((acc, curr) => acc + (curr.credit || 0), 0);
    const balance = totalDebit - totalCredit;

    const handleSubmit = async () => {
        if (Math.abs(balance) > 0.01) {
            toast.error('O lançamento não está balanceado (Débito != Crédito)');
            return;
        }
        if (lines.some(l => !l.accountId)) {
            toast.error('Todas as linhas devem ter uma conta selecionada');
            return;
        }

        setLoading(true);
        try {
            await onSave({ ...header, lines });
            toast.success('Lançamento guardado com sucesso');
            onClose();
        } catch (error) {
            // toast handled by caller or above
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
                maxWidth: '1200px',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '90vh',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.8rem', borderRadius: '12px', color: '#3b82f6' }}>
                            <FileText size={24} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>Lançamento Manual</h2>
                            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Registo direto no Diário Geral</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: '#94a3b8', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Form Body */}
                <div style={{ padding: '2rem', overflowY: 'auto', flex: 1 }}>
                    {/* Header Info */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                <Calendar size={14} /> Data do Lançamento
                            </label>
                            <input
                                type="date"
                                value={header.date}
                                onChange={(e) => setHeader({ ...header, date: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', padding: '0.8rem', color: 'white' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                <FileText size={14} /> Descrição Geral
                            </label>
                            <input
                                type="text"
                                placeholder="Ex: Pagamento de Rendas..."
                                value={header.description}
                                onChange={(e) => setHeader({ ...header, description: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', padding: '0.8rem', color: 'white' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                <Hash size={14} /> Referência/Doc
                            </label>
                            <input
                                type="text"
                                placeholder="Nº Documento..."
                                value={header.reference}
                                onChange={(e) => setHeader({ ...header, reference: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', padding: '0.8rem', color: 'white' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                <BookOpen size={14} /> Diário
                            </label>
                            <select
                                value={header.journal}
                                onChange={(e) => setHeader({ ...header, journal: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', padding: '0.8rem', color: 'white' }}
                            >
                                <option value="GERAL">Diário Geral</option>
                                <option value="VENDAS">Vendas</option>
                                <option value="COMPRAS">Compras</option>
                                <option value="BANCOS">Bancos</option>
                                <option value="CAIXA">Caixa</option>
                            </select>
                        </div>
                    </div>

                    {/* Lines Table */}
                    <div style={{ borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255, 255, 255, 0.02)', textAlign: 'left', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                    <th style={{ padding: '1rem' }}>Conta (PGCA)</th>
                                    <th style={{ padding: '1rem' }}>C. Custo</th>
                                    <th style={{ padding: '1rem' }}>Descrição da Linha</th>
                                    <th style={{ padding: '1rem', width: '150px' }}>Débito</th>
                                    <th style={{ padding: '1rem', width: '150px' }}>Crédito</th>
                                    <th style={{ padding: '1rem', width: '50px' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {lines.map((line) => (
                                    <tr key={line.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)' }}>
                                        <td style={{ padding: '0.5rem' }}>
                                            <select
                                                value={line.accountId}
                                                onChange={(e) => updateLine(line.id, 'accountId', e.target.value)}
                                                style={{ width: '100%', background: 'transparent', border: 'none', color: '#f1f5f9', cursor: 'pointer', outline: 'none' }}
                                            >
                                                <option value="">Selecionar Conta...</option>
                                                {accounts.map(acc => (
                                                    <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ padding: '0.5rem' }}>
                                            <select
                                                value={line.costCenterId || ''}
                                                onChange={(e) => updateLine(line.id, 'costCenterId', e.target.value)}
                                                style={{ width: '100%', background: 'transparent', border: 'none', color: '#f1f5f9', outline: 'none' }}
                                            >
                                                <option value="">Nenhum</option>
                                                {costCenters.map(cc => (
                                                    <option key={cc.id} value={cc.id}>{cc.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ padding: '0.5rem' }}>
                                            <input
                                                type="text"
                                                value={line.description}
                                                onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                                                style={{ width: '100%', background: 'transparent', border: 'none', color: '#f1f5f9', outline: 'none' }}
                                                placeholder="Descrição..."
                                            />
                                        </td>
                                        <td style={{ padding: '0.5rem' }}>
                                            <input
                                                type="number"
                                                value={line.debit || ''}
                                                onChange={(e) => updateLine(line.id, 'debit', parseFloat(e.target.value) || 0)}
                                                style={{ width: '100%', background: 'rgba(16, 185, 129, 0.05)', border: 'none', color: '#10b981', fontWeight: 'bold', textAlign: 'right', padding: '0.5rem', borderRadius: '4px', outline: 'none' }}
                                            />
                                        </td>
                                        <td style={{ padding: '0.5rem' }}>
                                            <input
                                                type="number"
                                                value={line.credit || ''}
                                                onChange={(e) => updateLine(line.id, 'credit', parseFloat(e.target.value) || 0)}
                                                style={{ width: '100%', background: 'rgba(239, 68, 68, 0.05)', border: 'none', color: '#ef4444', fontWeight: 'bold', textAlign: 'right', padding: '0.5rem', borderRadius: '4px', outline: 'none' }}
                                            />
                                        </td>
                                        <td style={{ padding: '0.5rem' }}>
                                            <button onClick={() => removeLine(line.id)} style={{ background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer' }}>
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button
                            onClick={addLine}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: 'none',
                                color: '#3b82f6',
                                fontSize: '0.8rem',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                cursor: 'pointer'
                            }}
                        >
                            <Plus size={16} /> ADICIONAR LINHA
                        </button>
                    </div>
                </div>

                {/* Footer / Summary */}
                <div style={{ padding: '2rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', background: 'rgba(255, 255, 255, 0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '0 0 24px 24px' }}>
                    <div style={{ display: 'flex', gap: '3rem' }}>
                        <div>
                            <span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Total Débito</span>
                            <p style={{ fontSize: '1.2rem', fontWeight: '900', color: '#10b981', margin: 0 }}>{totalDebit.toLocaleString()} Kz</p>
                        </div>
                        <div>
                            <span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Total Crédito</span>
                            <p style={{ fontSize: '1.2rem', fontWeight: '900', color: '#ef4444', margin: 0 }}>{totalCredit.toLocaleString()} Kz</p>
                        </div>
                        <div>
                            <span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Saldo</span>
                            <p style={{ fontSize: '1.2rem', fontWeight: '900', color: balance === 0 ? '#3b82f6' : '#f59e0b', margin: 0 }}>{balance.toLocaleString()} Kz</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button onClick={onClose} style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontWeight: '700', cursor: 'pointer' }}>CANCELAR</button>
                        <button
                            disabled={loading || Math.abs(balance) > 0.01}
                            onClick={handleSubmit}
                            style={{
                                padding: '0.8rem 2rem',
                                borderRadius: '12px',
                                background: balance === 0 ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : '#334155',
                                color: 'white',
                                border: 'none',
                                fontWeight: '700',
                                cursor: balance === 0 ? 'pointer' : 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.6rem',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            <Save size={18} /> {loading ? 'A GUARDAR...' : 'GUARDAR LANÇAMENTO'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
