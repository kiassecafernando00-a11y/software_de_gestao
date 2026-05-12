'use client';

import React, { useState } from 'react';
import { X, Calendar, Save, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface PeriodModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
}

export const PeriodModal = ({ isOpen, onClose, onSave }: PeriodModalProps) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        year: new Date().getFullYear(),
        startDate: `${new Date().getFullYear()}-01-01`,
        endDate: `${new Date().getFullYear()}-12-31`,
        notes: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave(formData);
            toast.success(`Exercício ${formData.year} criado com sucesso`);
            onClose();
        } catch (error: any) {
            // Error handled by parent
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
                maxWidth: '500px',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '0.8rem', borderRadius: '12px', color: '#f59e0b' }}>
                            <Calendar size={24} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>Exercício Contábil</h2>
                            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Definir novo ano fiscal e períodos</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: '#94a3b8', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Info Alert */}
                <div style={{ margin: '1.5rem 2rem 0', padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.1)', display: 'flex', gap: '0.8rem' }}>
                    <AlertCircle size={18} style={{ color: '#3b82f6', flexShrink: 0 }} />
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, lineHeight: '1.4' }}>
                        Ao criar um novo exercício, o sistema irá gerar automaticamente <b>12 períodos mensais</b> (Janeiro a Dezembro) para Lançamentos.
                    </p>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                            <Clock size={14} /> Ano Fiscal
                        </label>
                        <input
                            type="number"
                            required
                            min="2000"
                            max="2100"
                            value={formData.year}
                            onChange={(e) => {
                                const y = parseInt(e.target.value);
                                setFormData({ ...formData, year: y, startDate: `${y}-01-01`, endDate: `${y}-12-31` });
                            }}
                            style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '0.8rem', color: 'white', fontSize: '1.1rem', fontWeight: 'bold' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                Data Início
                            </label>
                            <input
                                type="date"
                                required
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '0.8rem', color: 'white', fontSize: '0.9rem' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                Data Fim
                            </label>
                            <input
                                type="date"
                                required
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '0.8rem', color: 'white', fontSize: '0.9rem' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                            Observações (Opcional)
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            style={{ width: '100%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '0.8rem', color: 'white', fontSize: '0.9rem', minHeight: '60px', resize: 'vertical' }}
                            placeholder="Notas sobre este exercício..."
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontWeight: '700', cursor: 'pointer' }}>CANCELAR</button>
                        <button
                            disabled={loading}
                            type="submit"
                            style={{
                                padding: '0.8rem 2rem',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                color: 'white',
                                border: 'none',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.6rem',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            <Save size={18} /> {loading ? 'A CRIAR...' : 'CRIAR EXERCÍCIO'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
