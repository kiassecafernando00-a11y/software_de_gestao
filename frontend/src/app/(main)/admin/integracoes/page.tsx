
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
    Plug, Key, Trash2, Plus, Copy, Check,
    Globe, Smartphone, CreditCard, Server
} from 'lucide-react';
import { toast } from 'sonner';

interface ApiKey {
    id: string;
    name: string;
    keyPrefix: string;
    status: string;
    createdAt: string;
}

export default function IntegrationsPage() {
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [newKeyName, setNewKeyName] = useState('');
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Fetch initial keys
    useEffect(() => {
        fetchKeys();
    }, []);

    const fetchKeys = async () => {
        try {
            const res = await fetch('/api/admin/integrations/keys');
            if (res.ok) setKeys(await res.json());
        } catch (error) {
            console.error(error);
        }
    };

    const handleCreateKey = async () => {
        if (!newKeyName) return;
        setLoading(true);
        try {
            const res = await fetch('/api/admin/integrations/keys', {
                method: 'POST',
                body: JSON.stringify({ name: newKeyName })
            });
            const data = await res.json();

            if (res.ok) {
                setGeneratedKey(data.fullKey);
                setNewKeyName(''); // Reset input
                fetchKeys(); // Refresh list
            } else {
                toast.error('Erro ao criar chave: ' + data.error);
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setLoading(false);
        }
    };

    const handleRevoke = async (id: string) => {
        if (!window.confirm('Tem a certeza? Esta acção irá revogar o acesso imediatamente.')) return;

        try {
            await fetch(`/api/admin/integrations/keys/${id}`, { method: 'DELETE' });
            fetchKeys();
        } catch (error) {
            console.error(error);
        }
    };

    const [activeModal, setActiveModal] = useState<string | null>(null);
    const [webhookUrl, setWebhookUrl] = useState('');
    const [webhookSecret, setWebhookSecret] = useState('');
    const [posTerminals, setPosTerminals] = useState<any[]>([]);

    const openConfig = async (provider: string) => {
        setActiveModal(provider);
        try {
            const res = await fetch(`/api/admin/integrations/config/${provider}`);
            const data = await res.json();
            if (provider === 'SHOPIFY') {
                setWebhookUrl(data.config?.webhookUrl || '');
                setWebhookSecret(data.config?.webhookSecret || '');
            }
        } catch (e) { console.error(e) }
    };

    const saveConfig = async (provider: string, data: any) => {
        try {
            await fetch(`/api/admin/integrations/config/${provider}`, {
                method: 'POST',
                body: JSON.stringify({ config: data, status: 'ACTIVE' })
            });
            setActiveModal(null);
            toast.success('Configuração salva com sucesso!');
        } catch (e) { toast.error('Erro ao salvar'); }
    };

    return (
        <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Plug size={32} color="#60a5fa" />
                    Centro de Integrações
                </h1>
                <p style={{ color: '#94a3b8' }}>Gerencie conexões com sistemas externos, chaves de API e webhooks.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                {/* Banking Integration */}
                <Card style={{ padding: '1.5rem', background: 'var(--bg-card)', borderTop: '4px solid #10b981' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Bancos & Pagamentos</h3>
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>Importação automática de extratos e reconciliação.</p>
                        </div>
                        <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem' }}>
                            <CreditCard size={24} color="#10b981" />
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                        <Button style={{ width: '100%', justifyContent: 'center', background: '#334155' }} disabled>
                            Em Breve
                        </Button>
                    </div>
                </Card>

                {/* E-commerce Integration */}
                <Card style={{ padding: '1.5rem', background: 'var(--bg-card)', borderTop: '4px solid #f59e0b' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Loja Online / Webhooks</h3>
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>Receber pedidos via Webhook.</p>
                        </div>
                        <div style={{ padding: '0.5rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '0.5rem' }}>
                            <Globe size={24} color="#f59e0b" />
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                        <Button onClick={() => openConfig('SHOPIFY')} style={{ width: '100%', justifyContent: 'center', background: '#d97706', color: 'white' }}>
                            Configurar Conexão
                        </Button>
                    </div>
                </Card>

                {/* External POS */}
                <Card style={{ padding: '1.5rem', background: 'var(--bg-card)', borderTop: '4px solid #8b5cf6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>POS Externo</h3>
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>Conectar terminais móveis.</p>
                        </div>
                        <div style={{ padding: '0.5rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '0.5rem' }}>
                            <Smartphone size={24} color="#8b5cf6" />
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                        <Button onClick={() => toast.info('Use a Chave de API abaixo para conectar seu terminal POS.')} style={{ width: '100%', justifyContent: 'center', background: '#7c3aed', color: 'white' }}>
                            Gerir Terminais
                        </Button>
                    </div>
                </Card>
            </div>

            {/* API Keys Section */}
            <Card style={{ padding: '2rem', background: 'var(--bg-card)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <Key size={24} color="#fbbf24" />
                        Chaves de API
                    </h2>
                </div>

                {/* Key Generation Form */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '0.5rem', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', color: '#94a3b8', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Nome da Aplicação / Sistema</label>
                        <Input
                            value={newKeyName}
                            onChange={(e) => setNewKeyName(e.target.value)}
                            placeholder="Ex: Website Institucional"
                            style={{ background: '#1e293b', border: '1px solid #334155', color: 'white' }}
                        />
                    </div>
                    <Button
                        onClick={handleCreateKey}
                        disabled={loading || !newKeyName}
                        style={{ height: '2.5rem', background: '#3b82f6', color: 'white' }}
                    >
                        {loading ? 'Gerando...' : <><Plus size={16} style={{ marginRight: '0.5rem' }} /> Gerar Nova Chave</>}
                    </Button>
                </div>

                {/* Display Newly Generated Key */}
                {generatedKey && (
                    <div style={{ marginBottom: '2rem', background: '#10b9811a', border: '1px solid #10b981', padding: '1.5rem', borderRadius: '0.5rem' }}>
                        <h4 style={{ color: '#10b981', fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Check size={18} /> Chave Gerada com Sucesso
                        </h4>
                        <p style={{ color: '#d1fae5', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            Copie esta chave agora. Ela não será mostrada novamente.
                        </p>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <code style={{ flex: 1, background: '#064e3b', padding: '0.75rem', borderRadius: '0.25rem', color: '#ecfdf5', fontFamily: 'monospace' }}>
                                {generatedKey}
                            </code>
                            <Button
                                onClick={() => navigator.clipboard.writeText(generatedKey)}
                                style={{ background: '#059669' }}
                            >
                                <Copy size={18} />
                            </Button>
                        </div>
                        <Button
                            onClick={() => setGeneratedKey(null)}
                            style={{ marginTop: '1rem', background: 'transparent', border: '1px solid #059669', color: '#059669', fontSize: '0.875rem' }}
                        >
                            Fechar
                        </Button>
                    </div>
                )}

                {/* Keys Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #334155', textAlign: 'left' }}>
                                <th style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>NOME</th>
                                <th style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>PREFIXO</th>
                                <th style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>CRIADO EM</th>
                                <th style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>STATUS</th>
                                <th style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', textAlign: 'right' }}>AÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {keys.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        Nenhuma chave de API activa.
                                    </td>
                                </tr>
                            ) : (
                                keys.map((key) => (
                                    <tr key={key.id} style={{ borderBottom: '1px solid #1e293b' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>{key.name}</td>
                                        <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#cbd5e1' }}>{key.keyPrefix}</td>
                                        <td style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>
                                            {new Date(key.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '1rem',
                                                fontSize: '0.75rem',
                                                background: key.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                                color: key.status === 'ACTIVE' ? '#34d399' : '#f87171'
                                            }}>
                                                {key.status === 'ACTIVE' ? 'ACTIVO' : 'REVOGADO'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <Button
                                                onClick={() => handleRevoke(key.id)}
                                                style={{ background: 'transparent', color: '#ef4444', padding: '0.5rem' }}
                                                title="Revogar Acesso"
                                            >
                                                <Trash2 size={18} />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal Webhook Config */}
            {activeModal === 'SHOPIFY' && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
                    <Card style={{ padding: '2rem', width: '500px', background: '#1e293b', border: '1px solid #334155' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>Configurar Webhook</h2>
                        <label className="block text-sm text-gray-400 mb-1">URL de Callback (Onde nós vamos enviar dados)</label>
                        <Input value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} placeholder="https://seu-site.ao/api/callback" className="mb-4 bg-slate-900 border-slate-700 text-white" />

                        <label className="block text-sm text-gray-400 mb-1">Segredo (Webhook Secret)</label>
                        <Input value={webhookSecret} onChange={e => setWebhookSecret(e.target.value)} type="password" placeholder="whsec_..." className="mb-6 bg-slate-900 border-slate-700 text-white" />

                        <div className="flex justify-end gap-2">
                            <Button onClick={() => setActiveModal(null)} variant="ghost" style={{ color: 'white' }}>Cancelar</Button>
                            <Button onClick={() => saveConfig('SHOPIFY', { webhookUrl, webhookSecret })} style={{ background: '#d97706' }}>Salvar</Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
