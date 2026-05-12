
'use client';

import { useState, useEffect, Fragment } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ScrollText, Filter, Eye, ChevronDown, ChevronUp } from 'lucide-react';

interface AuditLog {
    id: string;
    action: string;
    entity: string;
    details: string;
    createdAt: string;
    user: { name: string; email: string };
}

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const res = await fetch('/api/admin/audit?limit=100');
            if (res.ok) setLogs(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleRow = (id: string) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    return (
        <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <ScrollText size={32} color="#f472b6" />
                    Auditoria do Sistema
                </h1>
                <p style={{ color: '#94a3b8' }}>Registo de actividades para segurança e controlo interno.</p>
            </div>

            <Card style={{ padding: '0', background: 'var(--bg-card)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ color: 'white', fontWeight: 'bold' }}>Últimas 100 Ações</h3>
                    <Button onClick={fetchLogs} style={{ height: '2rem', fontSize: '0.8rem', background: '#334155' }}>
                        Atualizar
                    </Button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white', fontSize: '0.9rem' }}>
                        <thead style={{ background: '#0f172a' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', color: '#94a3b8' }}>DATA/HORA</th>
                                <th style={{ padding: '1rem', textAlign: 'left', color: '#94a3b8' }}>UTILIZADOR</th>
                                <th style={{ padding: '1rem', textAlign: 'left', color: '#94a3b8' }}>AÇÃO</th>
                                <th style={{ padding: '1rem', textAlign: 'left', color: '#94a3b8' }}>ENTIDADE</th>
                                <th style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8' }}>DETALHES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Carregando registros...</td></tr>
                            ) : logs.length === 0 ? (
                                <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Nenhum registro encontrado.</td></tr>
                            ) : (
                                logs.map(log => (
                                    <Fragment key={log.id}>
                                        <tr style={{ borderBottom: '1px solid #1e293b', background: expandedRow === log.id ? '#1e293b' : 'transparent' }}>
                                            <td style={{ padding: '1rem', color: '#cbd5e1' }}>
                                                {new Date(log.createdAt).toLocaleString()}
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: '500' }}>
                                                {log.user?.name || 'Sistema'}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '0.25rem',
                                                    background: log.action === 'DELETE' ? '#ef444420' : log.action === 'CREATE' ? '#10b98120' : '#3b82f620',
                                                    color: log.action === 'DELETE' ? '#f87171' : log.action === 'CREATE' ? '#34d399' : '#60a5fa',
                                                    fontSize: '0.75rem', fontWeight: 'bold'
                                                }}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#e2e8f0' }}>
                                                {log.entity}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                                                <button
                                                    onClick={() => toggleRow(log.id)}
                                                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                                                >
                                                    {expandedRow === log.id ? <ChevronUp size={18} /> : <Eye size={18} />}
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedRow === log.id && (
                                            <tr style={{ background: '#0f172a' }}>
                                                <td colSpan={5} style={{ padding: '1rem' }}>
                                                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#94a3b8', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                                                        {log.details || 'Nenhum detalhe adicional.'}
                                                    </pre>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
