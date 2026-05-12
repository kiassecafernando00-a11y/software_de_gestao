'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Download, FileText, AlertCircle, CheckCircle } from 'lucide-react';

export default function AgtReportsPage() {
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleDownload = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const res = await fetch(`/api/admin/reports/saft?month=${month}`);

            if (res.ok) {
                // Determine filename (fallback if header missing)
                const disposition = res.headers.get('Content-Disposition');
                let filename = `SAFT_AO_${month}.xml`;
                if (disposition && disposition.indexOf('filename=') !== -1) {
                    const match = disposition.match(/filename="?([^"]+)"?/);
                    if (match && match[1]) filename = match[1];
                }

                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                setSuccess('Ficheiro SAF-T gerado e baixado com sucesso!');
            } else {
                const data = await res.json();
                setError(data.error || 'Erro ao gerar ficheiro.');
            }
        } catch (err) {
            console.error(err);
            setError('Erro de conexão ao gerar o ficheiro.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <div>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)' }}>Exportação SAF-T (AGT)</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Gera o ficheiro XML padrão para submissão à Administração Geral Tributária (Angola).
                </p>
            </div>

            <Card style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px', color: '#3b82f6' }}>
                        <FileText size={32} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'white' }}>
                            Ficheiro Mensal de Faturas
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                            Selecione o mês e ano para gerar o ficheiro contendo todas as faturas e notas de crédito/débito emitidas.
                            Este ficheiro deve ser submetido no portal da AGT até o final do mês seguinte.
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Período de Referência</label>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <input
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            style={{
                                padding: '0.75rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)',
                                background: 'var(--bg-main)',
                                color: 'white',
                                fontSize: '1rem',
                                outline: 'none',
                                flex: 1,
                                minWidth: '200px'
                            }}
                        />
                        <Button
                            onClick={handleDownload}
                            disabled={loading}
                            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', minWidth: '180px', justifyContent: 'center' }}
                        >
                            {loading ? (
                                'Gerando...'
                            ) : (
                                <>
                                    <Download size={20} /> Baixar XML
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {error && (
                    <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CheckCircle size={20} />
                        {success}
                    </div>
                )}
            </Card>

            <div style={{ padding: '1rem 0', borderTop: '1px solid var(--color-border)' }}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>Requisitos Técnicos</h4>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }}></div>
                        Versão do Layout: 1.01_01
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }}></div>
                        Codificação: Windows-1252 (Standard AGT)
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6' }}></div>
                        Assinatura Digital: RSA-SHA1 (Incluído)
                    </li>
                </ul>
            </div>
        </div>
    );
}
