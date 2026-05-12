'use client';

import React, { useState } from 'react';
import {
    Database,
    Download,
    FileJson,
    RefreshCcw,
    Calendar,
    ArrowRightCircle,
    Server,
    Layers
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export default function IntegrationPage() {
    const [loading, setLoading] = useState(false);
    const [dates, setDates] = useState({
        start: new Date().toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0],
    });

    const handleExport = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/treasury/integration/export?startDate=${dates.start}&endDate=${dates.end}`);
            if (res.ok) {
                const data = await res.json();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `INTEGRACAO_CONTABIL_${dates.start}_${dates.end}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                toast.success('Exportação concluída com sucesso!');
            } else {
                toast.error('Erro ao gerar ficheiro de integração');
            }
        } catch (error) {
            toast.error('Falha na comunicação com o servidor');
        } finally {
            setLoading(false);
        }
    };

    const glassCard = {
        background: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '1.5rem',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        transition: 'all 0.3s ease'
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#020617',
            backgroundImage: 'radial-gradient(circle at 10% 10%, #1e293b 0%, #020617 100%)',
            padding: '2rem 3rem',
            color: 'white',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                <header style={{ marginBottom: '4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: 'rgba(79, 70, 229, 0.15)', padding: '1rem', borderRadius: '18px', border: '1px solid rgba(79, 70, 229, 0.2)' }}>
                            <Database style={{ color: '#818cf8' }} size={32} />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1.5px', background: 'linear-gradient(to right, #fff 40%, #818cf8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                                Integração Contabilística
                            </h1>
                            <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '600', marginTop: '0.4rem' }}>Extração de Fluxos para ERP Externos (Ponte Digital)</p>
                        </div>
                    </div>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                    {/* Controls */}
                    <Card style={{ ...glassCard, padding: '2.5rem' }}>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '2.5rem' }}>Parâmetros de Extração</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.8rem', letterSpacing: '1px' }}>Data Início</label>
                                <div style={{ position: 'relative' }}>
                                    <Calendar style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={18} />
                                    <input
                                        type="date"
                                        value={dates.start}
                                        onChange={e => setDates({ ...dates, start: e.target.value })}
                                        style={{ width: '100%', height: '54px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '14px', paddingLeft: '3rem', paddingRight: '1rem', color: 'white', fontWeight: '700', outline: 'none' }}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.8rem', letterSpacing: '1px' }}>Data Fim</label>
                                <div style={{ position: 'relative' }}>
                                    <Calendar style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={18} />
                                    <input
                                        type="date"
                                        value={dates.end}
                                        onChange={e => setDates({ ...dates, end: e.target.value })}
                                        style={{ width: '100%', height: '54px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '14px', paddingLeft: '3rem', paddingRight: '1rem', color: 'white', fontWeight: '700', outline: 'none' }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(79, 70, 229, 0.05)', padding: '2rem', borderRadius: '20px', border: '1px solid rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                                <div style={{ background: 'rgba(79, 70, 229, 0.15)', padding: '0.8rem', borderRadius: '14px' }}>
                                    <FileJson style={{ color: '#818cf8' }} size={24} />
                                </div>
                                <div>
                                    <p style={{ fontWeight: '900', fontSize: '1.1rem', margin: 0 }}>Formato Contabilístico (JSON)</p>
                                    <p style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', marginTop: '0.3rem', letterSpacing: '0.5px' }}>Padrão Exportação ERP (Primavera, Sage, SAP)</p>
                                </div>
                            </div>
                            <Button
                                onClick={handleExport}
                                disabled={loading}
                                style={{ background: '#4f46e5', color: 'white', fontWeight: '900', height: '48px', padding: '0 2rem', borderRadius: '12px', boxShadow: '0 10px 20px -5px rgba(79, 70, 229, 0.4)' }}
                            >
                                {loading ? <RefreshCcw className="animate-spin mr-2" /> : <Download className="mr-2" />}
                                Exportar
                            </Button>
                        </div>
                    </Card>

                    {/* Meta Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <Card style={{ ...glassCard, background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.8) 0%, rgba(67, 56, 202, 0.8) 100%)', border: 'none', padding: '2.5rem', boxShadow: '0 20px 40px -10px rgba(79, 70, 229, 0.4)' }}>
                            <Server style={{ color: 'rgba(255, 255, 255, 0.3)', marginBottom: '1.5rem' }} size={48} />
                            <h4 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '0.8rem' }}>Ponte Digital</h4>
                            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'rgba(255, 255, 255, 0.8)', fontWeight: '600' }}>
                                Esta ferramenta elimina a entrega manual de documentos ao seu contabilista. Exporte os dados e envie por email para sincronização imediata.
                            </p>
                        </Card>

                        <Card style={{ ...glassCard, background: 'rgba(15, 23, 42, 0.6)', padding: '2.5rem' }}>
                            <Layers style={{ color: '#334155', marginBottom: '1.5rem' }} size={48} />
                            <h4 style={{ fontSize: '1.25rem', fontWeight: '900', marginBottom: '1rem' }}>Sincronização Cloud</h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#10b981', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
                                Pronto para Exportação
                            </div>
                        </Card>
                    </div>
                </div>

                <footer style={{ marginTop: '5rem', paddingTop: '2.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#334155' }}>
                        <ArrowRightCircle size={20} />
                        <span style={{ fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.3em' }}>Fluxo de Segurança Bancária & Auditoria 2026</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
