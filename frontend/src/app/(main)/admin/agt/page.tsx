
'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FileText, Download, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AgtPage() {
    const [month, setMonth] = useState<string>((new Date().getMonth() + 1).toString());
    const [year, setYear] = useState<string>(new Date().getFullYear().toString());
    const [loading, setLoading] = useState(false);

    const handleDownload = () => {
        setLoading(true);
        // Direct download link
        window.location.href = `/api/saft?month=${month}&year=${year}`;

        // Simple timeout to reset loading state
        setTimeout(() => setLoading(false), 2000);
    };

    const months = [
        { val: '1', label: 'Janeiro' }, { val: '2', label: 'Fevereiro' },
        { val: '3', label: 'Março' }, { val: '4', label: 'Abril' },
        { val: '5', label: 'Maio' }, { val: '6', label: 'Junho' },
        { val: '7', label: 'Julho' }, { val: '8', label: 'Agosto' },
        { val: '9', label: 'Setembro' }, { val: '10', label: 'Outubro' },
        { val: '11', label: 'Novembro' }, { val: '12', label: 'Dezembro' }
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

    return (
        <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <ShieldCheck size={32} color="#60a5fa" />
                    Conformidade AGT
                </h1>
                <p style={{ color: '#94a3b8' }}>Exportação de ficheiros SAF-T (PT) e gestão de conformidade fiscal.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

                {/* Export Card */}
                <Card style={{ padding: '2rem', borderTop: '4px solid #3b82f6', background: 'var(--bg-card)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white' }}>Exportar SAF-T</h2>
                            <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>Standard Audit File for Tax Purposes</p>
                        </div>
                        <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', color: '#60a5fa' }}>
                            <FileText size={24} />
                        </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.875rem', color: '#e2e8f0' }}>
                            <AlertCircle size={18} color="#60a5fa" style={{ flexShrink: 0 }} />
                            <p>Este ficheiro deve ser submetido no portal da AGT até ao dia 15 do mês seguinte.</p>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', marginBottom: '0.5rem' }}>Mês</label>
                            <select
                                value={month}
                                onChange={(e) => setMonth(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #475569', outline: 'none', background: '#1e293b', color: 'white' }}
                            >
                                {months.map(m => <option key={m.val} value={m.val}>{m.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', marginBottom: '0.5rem' }}>Ano</label>
                            <select
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #475569', outline: 'none', background: '#1e293b', color: 'white' }}
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>

                    <Button
                        onClick={handleDownload}
                        disabled={loading}
                        style={{ width: '100%', justifyContent: 'center', backgroundColor: '#3b82f6', color: 'white', height: '3rem', fontSize: '1rem' }}
                    >
                        {loading ? 'Processando...' : (
                            <>
                                <Download size={18} style={{ marginRight: '0.5rem' }} />
                                Descarregar Ficheiro XML
                            </>
                        )}
                    </Button>
                </Card>

                {/* Info Card */}
                <Card style={{ padding: '2rem', background: '#f8fafc', border: 'dashed 2px #e2e8f0', boxShadow: 'none' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 'bold', color: '#475569', marginBottom: '1rem' }}>Estado da Certificação</h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
                            <span style={{ color: '#64748b' }}>Versão do SAF-T</span>
                            <span style={{ fontWeight: '600', color: '#0f172a' }}>1.01_01 (Angola)</span>
                        </div>
                        <br />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
                            <span style={{ color: '#64748b' }}>Assinatura Digital</span>
                            <span style={{ fontWeight: '600', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <ShieldCheck size={14} /> Ativa (RSA)
                            </span>
                        </div>
                        <br />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
                            <span style={{ color: '#64748b' }}>Certificado nº</span>
                            <span style={{ fontWeight: '600', color: '#0f172a' }}>00/AGT/2025</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
