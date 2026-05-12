'use client';

import { useState, useEffect } from 'react';
import {
    Shield, History, Database, Download, RefreshCw,
    Trash2, AlertTriangle, FileText, Search, User, Lock
} from 'lucide-react';
import { toast } from 'sonner';

export default function SecurityPage() {
    const [activeTab, setActiveTab] = useState<'LOGS' | 'BACKUPS'>('LOGS');

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#020617',
            backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 50%)',
            color: 'white',
            fontFamily: 'system-ui, sans-serif',
            padding: '2rem'
        }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{
                        fontSize: '2.5rem', fontWeight: '800', margin: 0,
                        background: 'linear-gradient(to right, #4ade80, #22d3ee)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        display: 'flex', alignItems: 'center', gap: '1rem'
                    }}>
                        <Shield size={40} className="text-emerald-400" />
                        Segurança & Auditoria
                    </h1>
                    <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginTop: '0.5rem' }}>
                        Supervisão de atividades e proteção de dados
                    </p>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        onClick={() => setActiveTab('LOGS')}
                        style={{
                            padding: '1rem 2rem',
                            borderRadius: '0.75rem',
                            background: activeTab === 'LOGS' ? 'rgba(34, 211, 238, 0.1)' : 'transparent',
                            border: `1px solid ${activeTab === 'LOGS' ? 'rgba(34, 211, 238, 0.3)' : 'rgba(255,255,255,0.1)'}`,
                            color: activeTab === 'LOGS' ? '#22d3ee' : '#94a3b8',
                            cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <History size={18} /> Logs de Auditoria
                    </button>
                    <button
                        onClick={() => setActiveTab('BACKUPS')}
                        style={{
                            padding: '1rem 2rem',
                            borderRadius: '0.75rem',
                            background: activeTab === 'BACKUPS' ? 'rgba(74, 222, 128, 0.1)' : 'transparent',
                            border: `1px solid ${activeTab === 'BACKUPS' ? 'rgba(74, 222, 128, 0.3)' : 'rgba(255,255,255,0.1)'}`,
                            color: activeTab === 'BACKUPS' ? '#4ade80' : '#94a3b8',
                            cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        <Database size={18} /> Backups do Sistema
                    </button>
                </div>

                {activeTab === 'LOGS' ? <AuditLogsTab /> : <BackupsTab />}

            </div>
        </div>
    );
}

// --- COMPONENTS ---

function AuditLogsTab() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchLogs();
    }, [page]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/security/logs?page=${page}&limit=20`);
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs);
                setTotalPages(data.pages);
            }
        } catch (error) {
            toast.error('Erro ao carregar logs');
        } finally {
            setLoading(false);
        }
    };

    const getActionColor = (action: string) => {
        if (action.includes('DELETE')) return '#ef4444'; // Red
        if (action.includes('UPDATE')) return '#f59e0b'; // Amber
        if (action.includes('CREATE')) return '#10b981'; // Green
        return '#3b82f6'; // Blue
    };

    return (
        <div style={{
            background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', overflow: 'hidden'
        }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', margin: 0 }}>Atividade Recente</h3>
                <button onClick={fetchLogs} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    <RefreshCw size={18} />
                </button>
            </div>

            <div style={{ width: '100%', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead>
                        <tr style={{ background: 'rgba(0,0,0,0.2)', textAlign: 'left', color: '#94a3b8' }}>
                            <th style={{ padding: '1rem' }}>Data/Hora</th>
                            <th style={{ padding: '1rem' }}>Usuário</th>
                            <th style={{ padding: '1rem' }}>Ação</th>
                            <th style={{ padding: '1rem' }}>Entidade</th>
                            <th style={{ padding: '1rem' }}>Detalhes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Carregando...</td></tr>
                        ) : logs.length === 0 ? (
                            <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Nenhum registro encontrado.</td></tr>
                        ) : logs.map(log => (
                            <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem', color: '#cbd5e1' }}>
                                    {new Date(log.createdAt).toLocaleString('pt-AO')}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={14} />
                                        </div>
                                        {log.user?.name || 'Sistema'}
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.2rem 0.6rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: 'bold',
                                        backgroundColor: `${getActionColor(log.action)}20`, color: getActionColor(log.action)
                                    }}>
                                        {log.action}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: '#94a3b8' }}>{log.entity}</td>
                                <td style={{ padding: '1rem', color: '#64748b', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {log.details || '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}
                >Anterior</button>
                <span style={{ display: 'flex', alignItems: 'center', color: '#94a3b8' }}>Página {page} de {totalPages}</span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                    style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: page >= totalPages ? 'not-allowed' : 'pointer', opacity: page >= totalPages ? 0.5 : 1 }}
                >Próxima</button>
            </div>
        </div>
    );
}


function BackupsTab() {
    const [backups, setBackups] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [networkPath, setNetworkPath] = useState('');
    const [originalPath, setOriginalPath] = useState('');
    const [syncLoading, setSyncLoading] = useState(false);

    useEffect(() => {
        fetchBackups();
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (data.localBackupPath) {
                setNetworkPath(data.localBackupPath);
                setOriginalPath(data.localBackupPath);
            }
        } catch (e) { console.error(e); }
    }

    const saveSettings = async () => {
        setSyncLoading(true);
        try {
            await fetch('/api/settings', {
                method: 'POST',
                body: JSON.stringify({ localBackupPath: networkPath })
            });
            setOriginalPath(networkPath);
            toast.success('Caminho de rede salvo!');
        } catch (error) {
            toast.error('Erro ao salvar configuração');
        } finally {
            setSyncLoading(false);
        }
    }

    const fetchBackups = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/security/backups');
            if (res.ok) setBackups(await res.json());
        } catch (error) {
            toast.error('Erro ao listar backups');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBackup = async () => {
        setProcessing(true);
        try {
            const res = await fetch('/api/admin/security/backups', { method: 'POST' });
            const data = await res.json();

            if (res.ok) {
                toast.success('Backup criado com sucesso!');
                if (data.sync === 'success') toast.success('Sincronizado na rede!');
                else if (data.sync === 'failed') toast.error('Falha na sincronização de rede');

                fetchBackups();
            } else {
                toast.error('Falha ao criar backup');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setProcessing(false);
        }
    };

    const handleRestore = async (filename: string) => {
        if (!window.confirm('ATENÇÃO: Isso irá substituir os dados atuais pelos do backup selecionado. Deseja continuar?')) return;

        const loadingToast = toast.loading('Restaurando sistema...');
        try {
            const res = await fetch('/api/admin/security/backups', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filename })
            });

            if (res.ok) {
                toast.dismiss(loadingToast);
                toast.success('Restauração concluíà! O sistema será recarregado.');
                window.location.reload();
            } else {
                toast.dismiss(loadingToast);
                const data = await res.json();
                toast.error(data.error || 'Erro na restauração');
            }
        } catch (error) {
            toast.dismiss(loadingToast);
            toast.error('Erro crítico na restauração');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!window.confirm(`Deseja restaurar o backup do arquivo "${file.name}"? Isso substituirá os dados atuais.`)) return;

        const formData = new FormData();
        formData.append('file', file);

        const loadingToast = toast.loading('Enviando e restaurando backup...');
        try {
            const res = await fetch('/api/admin/security/backups', {
                method: 'PUT',
                body: formData
            });

            if (res.ok) {
                toast.dismiss(loadingToast);
                toast.success('Restauração por upload concluíÚ! O sistema será recarregado.');
                window.location.reload();
            } else {
                toast.dismiss(loadingToast);
                toast.error('Erro ao restaurar arquivo');
            }
        } catch (error) {
            toast.dismiss(loadingToast);
            toast.error('Erro de conexão');
        }
    };

    const handleDelete = async (filename: string) => {
        if (!window.confirm('Tem certeza que deseja apagar este backup?')) return;
        try {
            const res = await fetch('/api/admin/security/backups', {
                method: 'DELETE',
                body: JSON.stringify({ filename })
            });
            if (res.ok) {
                toast.success('Backup removido');
                fetchBackups();
            }
        } catch (error) {
            toast.error('Erro ao remover');
        }
    };

    const handleDownload = (filename: string) => {
        window.open(`/api/admin/security/backups?action=download&file=${filename}`, '_blank');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Action Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>

                {/* Create Backup */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(16, 185, 129, 0.05))',
                    border: '1px solid rgba(74, 222, 128, 0.2)', padding: '2rem', borderRadius: '1rem',
                    display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
                }}>
                    <div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4ade80', margin: '0 0 0.5rem 0' }}>Novo Backup</h3>
                        <p style={{ color: '#ecfdf5', margin: '0 0 1.5rem 0' }}>Gere uma cópia instantânea local e na rede.</p>
                    </div>
                    <button
                        onClick={handleCreateBackup}
                        disabled={processing}
                        style={{
                            padding: '1rem', borderRadius: '0.75rem', border: 'none',
                            background: '#16a34a', color: 'white', fontWeight: 'bold', fontSize: '1rem',
                            cursor: processing ? 'wait' : 'pointer', boxShadow: '0 4px 12px rgba(22, 163, 74, 0.4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: processing ? 0.7 : 1
                        }}
                    >
                        {processing ? <RefreshCw className="animate-spin" /> : <Database />}
                        {processing ? 'Gerando...' : 'Criar Backup Agora'}
                    </button>
                </div>

                {/* Upload Restore */}
                <div style={{
                    background: 'rgba(30, 41, 59, 0.6)', border: '1px dashed rgba(255,255,255,0.2)', padding: '2rem', borderRadius: '1rem',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'
                }}>
                    <History size={40} color="#94a3b8" style={{ marginBottom: '1rem' }} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', margin: '0 0 0.5rem 0' }}>Restaurar Arquivo</h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Arraste ou clique para enviar um arquivo .db</p>

                    <label style={{
                        padding: '0.75rem 1.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '0.5rem',
                        cursor: 'pointer', color: 'white', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem',
                        transition: 'background 0.2s'
                    }} className="hover:bg-white/20">
                        <Download size={18} /> Selecionar Arquivo
                        <input type="file" accept=".db,.sqlite,.sql" style={{ display: 'none' }} onChange={handleFileUpload} />
                    </label>
                </div>

                {/* Network Sync Config */}
                <div style={{
                    background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.1)', padding: '2rem', borderRadius: '1rem',
                    gridColumn: '1 / -1' // Full width
                }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <RefreshCw size={20} className="text-blue-400" /> Sincronização em Rede
                    </h3>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '300px' }}>
                            <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Caminho da Pasta de Rede (Ex: D:\Backups ou \\Server\Share)</label>
                            <input
                                type="text"
                                value={networkPath}
                                onChange={(e) => setNetworkPath(e.target.value)}
                                placeholder="Caminho local ou de rede..."
                                style={{
                                    width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.3)',
                                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white'
                                }}
                            />
                        </div>
                        <button
                            onClick={saveSettings}
                            disabled={syncLoading || networkPath === originalPath}
                            style={{
                                padding: '0.75rem 1.5rem', background: networkPath === originalPath ? 'rgba(255,255,255,0.1)' : '#3b82f6',
                                color: networkPath === originalPath ? '#94a3b8' : 'white', border: 'none', borderRadius: '0.5rem', fontWeight: 'bold', cursor: 'pointer',
                                height: '42px'
                            }}
                        >
                            {syncLoading ? 'Salvando...' : 'Salvar Caminho'}
                        </button>
                    </div>
                </div>
            </div>

            {/* List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {backups.map(file => (
                    <div key={file.name} style={{
                        background: 'rgba(30, 41, 59, 0.6)', backdropFilter: 'blur(12px)',
                        padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex', flexDirection: 'column', gap: '1rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '0.8rem', background: 'rgba(74, 222, 128, 0.1)', borderRadius: '0.5rem', color: '#4ade80' }}>
                                <FileText size={24} />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{file.size} • {new Date(file.date).toLocaleString()}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                            <button
                                onClick={() => handleDownload(file.name)}
                                title="Baixar"
                                style={{
                                    padding: '0.6rem', borderRadius: '0.5rem', border: 'none',
                                    background: 'rgba(255,255,255,0.1)', color: 'white', fontWeight: 'bold', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1
                                }}
                            >
                                <Download size={16} />
                            </button>
                            <button
                                onClick={() => handleRestore(file.name)}
                                title="Restaurar este backup"
                                style={{
                                    padding: '0.6rem', borderRadius: '0.5rem', border: 'none',
                                    background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', fontWeight: 'bold', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1
                                }}
                            >
                                <History size={16} />
                            </button>
                            <button
                                onClick={() => handleDelete(file.name)}
                                title="Apagar"
                                style={{
                                    padding: '0.6rem', borderRadius: '0.5rem', border: 'none',
                                    background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
