
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ShieldCheck, Database, Server, RefreshCw, Key, Wrench } from 'lucide-react';
import { toast } from 'sonner';

export default function CompliancePage() {
    const [healthStatus, setHealthStatus] = useState<'IDLE' | 'CHECKING' | 'SECURE' | 'COMPROMISED'>('IDLE');
    const [systemStatus, setSystemStatus] = useState<any>(null);
    const [report, setReport] = useState<any>(null);

    // Initial Status Load
    useEffect(() => {
        fetch('/api/system/integrity')
            .then(res => res.json())
            .then(data => setSystemStatus(data))
            .catch(err => console.error(err));
    }, []);

    const runHealthCheck = async () => {
        setHealthStatus('CHECKING');
        try {
            const res = await fetch('/api/system/integrity', { method: 'POST' });
            const data = await res.json();

            if (data.valid) {
                setHealthStatus('SECURE');
                setReport({
                    totalInvoices: data.totalScanned,
                    chainValid: true,
                    message: data.message
                });
            } else {
                setHealthStatus('COMPROMISED');
                setReport({
                    totalInvoices: data.totalScanned,
                    chainValid: false,
                    brokenCount: data.brokenCount,
                    message: data.message
                });
            }
        } catch (error) {
            setHealthStatus('COMPROMISED');
        }
    };

    const repairChain = async () => {
        if (!window.confirm('ATENÇÃO: Isso irá recalcular os hashes das faturas quebradas. Usar APENAS em ambiente de desenvolvimento/teste. Continuar?')) return;

        setHealthStatus('CHECKING');
        try {
            const res = await fetch('/api/system/integrity', { method: 'PUT' });
            const data = await res.json();

            toast.success(data.message || 'Cadeia reparada com sucesso.');
            runHealthCheck(); // Re-run check to confirm validity
        } catch (error) {
            toast.error('Falha ao reparar cadeia.');
            setHealthStatus('COMPROMISED');
        }
    };

    return (
        <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <ShieldCheck size={32} color="#10b981" />
                    Compliance & Integridade
                </h1>
                <p style={{ color: '#94a3b8' }}>Verificação de integridade de dados e conformidade fiscal (AGT).</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Health Check Card */}
                <Card style={{ padding: '2rem', background: 'var(--bg-card)', borderTop: `4px solid ${healthStatus === 'SECURE' ? '#10b981' : healthStatus === 'COMPROMISED' ? '#ef4444' : '#3b82f6'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white' }}>Verificação de Integridade</h2>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                Valida a cadeia de hashes de todas as faturas emitidas.
                            </p>
                        </div>
                        {healthStatus === 'CHECKING' ? (
                            <RefreshCw className="animate-spin" color="#3b82f6" size={32} />
                        ) : healthStatus === 'SECURE' ? (
                            <ShieldCheck color="#10b981" size={32} />
                        ) : healthStatus === 'COMPROMISED' ? (
                            <ShieldAlert color="#ef4444" size={32} />
                        ) : (
                            <Database color="#64748b" size={32} />
                        )}
                    </div>

                    {healthStatus === 'IDLE' && (
                        <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>
                            <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>O sistema está pronto para verificar a base de dados.</p>
                            <Button onClick={runHealthCheck} style={{ background: '#3b82f6', color: 'white' }}>
                                Iniciar Verificação Global
                            </Button>
                        </div>
                    )}

                    {healthStatus === 'CHECKING' && (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <p style={{ color: '#60a5fa' }}>Auditando cadeia de hashes (Blockchain)...</p>
                        </div>
                    )}

                    {healthStatus === 'SECURE' && (
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #059669' }}>
                            <h3 style={{ color: '#34d399', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <ShieldCheck size={20} /> Sistema Integro
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
                                <div>
                                    <span style={{ color: '#94a3b8', display: 'block' }}>Faturas Verificadas</span>
                                    <strong style={{ color: 'white' }}>{report?.totalInvoices}</strong>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', display: 'block' }}>Cadeia de Hash</span>
                                    <strong style={{ color: '#34d399' }}>Válida</strong>
                                </div>
                            </div>
                            <Button onClick={() => setHealthStatus('IDLE')} style={{ marginTop: '1.5rem', width: '100%', background: 'transparent', border: '1px solid #059669', color: '#059669' }}>
                                Verificar Novamente
                            </Button>
                        </div>
                    )}

                    {healthStatus === 'COMPROMISED' && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #ef4444' }}>
                            <h3 style={{ color: '#ef4444', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <ShieldAlert size={20} /> Falha na Integridade
                            </h3>
                            <p style={{ color: '#fca5a5', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                {report?.message || 'Erro desconhecido na validação.'}
                            </p>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <Button onClick={() => setHealthStatus('IDLE')} style={{ flex: 1, background: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>
                                    Tentar Novamente
                                </Button>
                                <Button onClick={repairChain} style={{ flex: 1, background: '#ef4444', color: 'white' }}>
                                    <Wrench size={18} style={{ marginRight: '0.5rem' }} /> Reparar Cadeia
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>

                {/* System Stats */}
                <Card style={{ padding: '2rem', background: 'var(--bg-card)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem' }}>Estado do Servidor</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                        {/* Database Status */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#1e293b', borderRadius: '0.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Server size={20} color={systemStatus?.database?.status === 'ONLINE' ? "#10b981" : "#94a3b8"} />
                                <div>
                                    <p style={{ color: 'white', fontWeight: '500' }}>Base de Dados</p>
                                    <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                        {systemStatus ? `${systemStatus.database.type} (${systemStatus.database.latency}ms)` : 'Verificando...'}
                                    </p>
                                </div>
                            </div>
                            <span style={{ color: systemStatus?.database?.status === 'ONLINE' ? '#34d399' : '#ef4444', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                {systemStatus?.database?.status || 'CHECKING'}
                            </span>
                        </div>

                        {/* Signature Status */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#1e293b', borderRadius: '0.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <Key size={20} color={systemStatus?.signature?.status === 'ACTIVE' ? "#10b981" : "#94a3b8"} />
                                <div>
                                    <p style={{ color: 'white', fontWeight: '500' }}>Assinatura Digital</p>
                                    <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                        {systemStatus?.signature?.mode || 'RSA-SHA1'}
                                    </p>
                                </div>
                            </div>
                            <span style={{ color: systemStatus?.signature?.status === 'ACTIVE' ? '#34d399' : '#fbbf24', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                {systemStatus?.signature?.status || 'Checking...'}
                            </span>
                        </div>

                        {/* Stats Summary */}
                        {systemStatus?.integrity && (
                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #334155' }}>
                                <p style={{ color: '#94a3b8', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Faturas Emitidas:</span>
                                    <span style={{ color: 'white' }}>{systemStatus.integrity.totalSigned}</span>
                                </p>
                                <p style={{ color: '#94a3b8', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                                    <span>Última Sequência:</span>
                                    <span style={{ color: 'white' }}>{systemStatus.integrity.lastSequence}</span>
                                </p>
                            </div>
                        )}

                    </div>
                </Card>
            </div>
        </div>
    );
}
