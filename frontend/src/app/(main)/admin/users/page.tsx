'use client';
// Force Refresh Trigger

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { User, CheckCircle, XCircle, Shield, Clock, Trash2, Edit, FileText, UserCog, LayoutList, Search, Activity, ChevronDown, Lock } from 'lucide-react';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string; // USER, CASHIER, MANAGER, ADMIN
    status: string; // PENDING, APPROVED, REJECTED
    createdAt: string;
    branchId?: string | null;
    branch?: { name: string };
}

interface AuditLog {
    id: number;
    action: string;
    entity: string;
    entityId: string;
    userId: string;
    details: string;
    createdAt: string;
    user?: { name: string; email: string };
}

export default function AdminUsersPage() {
    const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');

    // Users State
    const [users, setUsers] = useState<UserData[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);

    // Audit State
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Initial Load
    useEffect(() => {
        fetchUsers();
        fetchBranches();
    }, []);

    const [branches, setBranches] = useState<any[]>([]);

    const fetchBranches = async () => {
        try {
            const res = await fetch('/api/branches');
            if (res.ok) setBranches(await res.json());
        } catch (e) { console.error(e); }
    };

    // Fetch Logs when tab changes to audit
    useEffect(() => {
        if (activeTab === 'audit' && logs.length === 0) {
            fetchLogs();
        }
    }, [activeTab]);

    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);
            const res = await fetch('/api/admin/users');
            if (res.ok) setUsers(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingUsers(false);
        }
    };

    const fetchLogs = async () => {
        try {
            setLoadingLogs(true);
            const res = await fetch('/api/admin/audit');
            if (res.ok) setLogs(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingLogs(false);
        }
    };

    const handleUpdateStatus = async (userId: string, newStatus: string) => {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, status: newStatus }),
            });
            if (res.ok) {
                setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
            }
        } catch (error) { console.error(error); }
    };

    const handleUpdateRole = async (userId: string, newRole: string) => {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, role: newRole }),
            });
            if (res.ok) {
                setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
            }
        } catch (error) { console.error(error); }
    };

    const handleUpdateBranch = async (userId: string, branchId: string) => {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, branchId: branchId || null }),
            });
            if (res.ok) {
                const branchName = branches.find(b => b.id === branchId)?.name || null;
                setUsers(prev => prev.map(u => u.id === userId ? { ...u, branchId, branch: branchName ? { name: branchName } : undefined } : u));
            }
        } catch (error) { console.error(error); }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!window.confirm('Tem certeza que deseja eliminar este utilizador?')) return;
        try {
            await fetch(`/api/admin/users?id=${userId}`, { method: 'DELETE' });
            setUsers(prev => prev.filter(u => u.id !== userId));
        } catch (error) { console.error(error); }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'APPROVED': return { bg: 'rgba(21, 128, 61, 0.2)', text: '#4ade80', label: 'ATIVO' };
            case 'PENDING': return { bg: 'rgba(234, 179, 8, 0.2)', text: '#fde047', label: 'PENDENTE' };
            case 'REJECTED': return { bg: 'rgba(220, 38, 38, 0.2)', text: '#f87171', label: 'BLOQUEADO' };
            default: return { bg: 'rgba(75, 85, 99, 0.2)', text: '#9ca3af', label: 'DESCONHECIDO' };
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'ADMIN': return { bg: 'rgba(126, 34, 206, 0.2)', text: '#d8b4fe', label: 'ADMINISTRADOR', icon: Shield };
            case 'MANAGER': return { bg: 'rgba(29, 78, 216, 0.2)', text: '#60a5fa', label: 'FINANCEIRO', icon: Activity };
            case 'CASHIER': return { bg: 'rgba(21, 128, 61, 0.2)', text: '#4ade80', label: 'VENDEDOR', icon: User };
            default: return { bg: 'rgba(75, 85, 99, 0.2)', text: '#9ca3af', label: 'VISITANTE', icon: User };
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ padding: '1rem', background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', borderRadius: '1rem', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(37, 99, 235, 0.5)' }}>
                    <Shield size={32} />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#ffffff', marginBottom: '0.25rem', textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>Controlo de Acesso & Segurança</h1>
                    <p style={{ color: '#9ca3af', fontSize: '1rem' }}>Gerencie permissões e monitore a integridade do sistema.</p>
                </div>
            </div>

            {/* Fixed Tabs - Dark Style */}
            <div style={{ display: 'flex', padding: '0.25rem', backgroundColor: '#111827', borderRadius: '0.75rem', width: 'fit-content', gap: '0.25rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                <button
                    onClick={() => setActiveTab('users')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '0.5rem',
                        fontWeight: '600', transition: 'all 0.2s', fontSize: '0.95rem',
                        backgroundColor: activeTab === 'users' ? '#1f2937' : 'transparent',
                        color: activeTab === 'users' ? '#ffffff' : '#9ca3af',
                        boxShadow: activeTab === 'users' ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
                        cursor: 'pointer', border: 'none', borderBottom: activeTab === 'users' ? '2px solid #2563eb' : 'none'
                    }}
                >
                    <UserCog size={18} />
                    Utilizadores & Permissões
                </button>
                <button
                    onClick={() => setActiveTab('audit')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '0.5rem',
                        fontWeight: '600', transition: 'all 0.2s', fontSize: '0.95rem',
                        backgroundColor: activeTab === 'audit' ? '#1f2937' : 'transparent',
                        color: activeTab === 'audit' ? '#ffffff' : '#9ca3af',
                        boxShadow: activeTab === 'audit' ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
                        cursor: 'pointer', border: 'none', borderBottom: activeTab === 'audit' ? '2px solid #2563eb' : 'none'
                    }}
                >
                    <Activity size={18} />
                    Registo de Auditoria
                </button>
            </div>

            {activeTab === 'users' && (
                <Card style={{ borderRadius: '1rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#111827' }}> {/* Dark Card bg */}
                    <div style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <User size={24} style={{ color: '#3b82f6' }} />
                                    Utilizadores Registados
                                </h2>
                                <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.25rem' }}>Gerencie quem tem acesso ao quê.</p>
                            </div>
                            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#ffffff', backgroundColor: '#2563eb', padding: '0.5rem 1rem', borderRadius: '9999px', boxShadow: '0 0 10px rgba(37,99,235,0.4)' }}>
                                {users.length} Utilizadores Ativos
                            </span>
                        </div>

                        <div style={{ borderRadius: '0.75rem', border: '1px solid #374151', overflow: 'hidden', backgroundColor: '#0f172a' }}> {/* Darker Table container */}
                            <Table>
                                <TableHeader style={{ backgroundColor: '#030712' }}>
                                    <TableRow>
                                        <TableHead style={{ padding: '1.25rem 1.5rem', color: '#ffffff', fontWeight: 'bold' }}>Nome / Email</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff', fontWeight: 'bold' }}>Filial</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff', fontWeight: 'bold' }}>Função (Nível de Acesso)</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff', fontWeight: 'bold' }}>Status</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff', fontWeight: 'bold' }}>Data Registo</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1.5rem', color: '#ffffff', fontWeight: 'bold', textAlign: 'right' }}>Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loadingUsers ? (
                                        <TableRow><TableCell colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Carregando...</TableCell></TableRow>
                                    ) : users.map((user) => {
                                        const roleStyle = getRoleBadge(user.role);
                                        const statusStyle = getStatusStyle(user.status);
                                        const RoleIcon = roleStyle.icon;

                                        return (
                                            <TableRow key={user.id} style={{ borderBottom: '1px solid #1f2937', backgroundColor: '#111827' }}>
                                                <TableCell style={{ padding: '1.5rem 1.5rem', verticalAlign: 'middle' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                        <span style={{ fontWeight: 'bold', color: '#ffffff', fontSize: '1rem' }}>{user.name}</span>
                                                        <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>{user.email}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell style={{ padding: '1.5rem 1rem', verticalAlign: 'middle' }}>
                                                    <div style={{ position: 'relative', display: 'inline-block' }}>
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', gap: '0.25rem',
                                                            fontSize: '0.75rem', fontWeight: '600', color: user.branch ? '#60a5fa' : '#9ca3af',
                                                            cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: '0.375rem',
                                                            border: '1px solid #374151', backgroundColor: '#1f2937'
                                                        }}>
                                                            {user.branch?.name || 'Vincular Filial'} <ChevronDown size={12} />
                                                        </div>
                                                        <select
                                                            style={{
                                                                position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%'
                                                            }}
                                                            value={user.branchId || ''}
                                                            onChange={(e) => handleUpdateBranch(user.id, e.target.value)}
                                                        >
                                                            <option value="" style={{ color: 'black' }}>Nenhuma (Sede)</option>
                                                            {branches.map(b => (
                                                                <option key={b.id} value={b.id} style={{ color: 'black' }}>{b.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </TableCell>
                                                <TableCell style={{ padding: '1.5rem 1rem', verticalAlign: 'middle' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <span style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                                            padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                            fontSize: '0.75rem', fontWeight: 'bold',
                                                            backgroundColor: roleStyle.bg, color: roleStyle.text
                                                        }}>
                                                            <RoleIcon size={12} /> {roleStyle.label}
                                                        </span>

                                                        {user.role !== 'ADMIN' ? (
                                                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                                                <div style={{
                                                                    display: 'flex', alignItems: 'center', gap: '0.25rem',
                                                                    fontSize: '0.75rem', fontWeight: '600', color: '#9ca3af',
                                                                    cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: '0.375rem',
                                                                    border: '1px solid #374151', backgroundColor: '#1f2937'
                                                                }}>
                                                                    Alterar <ChevronDown size={12} />
                                                                </div>
                                                                <select
                                                                    style={{
                                                                        position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%'
                                                                    }}
                                                                    value={user.role}
                                                                    onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                                                                >
                                                                    <option value="USER" style={{ color: 'black' }}>Visitante</option>
                                                                    <option value="CASHIER" style={{ color: 'black' }}>Vendedor</option>
                                                                    <option value="MANAGER" style={{ color: 'black' }}>Financeiro</option>
                                                                </select>
                                                            </div>
                                                        ) : (
                                                            <span title="Admin não editável"><Lock size={14} style={{ color: '#6b7280' }} /></span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell style={{ padding: '1.5rem 1rem', verticalAlign: 'middle' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                            fontSize: '0.75rem', fontWeight: 'bold',
                                                            backgroundColor: statusStyle.bg, color: statusStyle.text
                                                        }}>
                                                            {statusStyle.label}
                                                        </span>
                                                        {user.status === 'PENDING' && (
                                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                <button title="Aprovar" onClick={() => handleUpdateStatus(user.id, 'APPROVED')} style={{ color: '#4ade80', background: 'none', border: 'none', cursor: 'pointer' }}><CheckCircle size={18} /></button>
                                                                <button title="Rejeitar" onClick={() => handleUpdateStatus(user.id, 'REJECTED')} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}><XCircle size={18} /></button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell style={{ padding: '1.5rem 1rem', verticalAlign: 'middle', color: '#9ca3af', fontSize: '0.875rem' }}>
                                                    {new Date(user.createdAt).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell style={{ padding: '1.5rem 1.5rem', textAlign: 'right', verticalAlign: 'middle' }}>
                                                    {user.role !== 'ADMIN' && (
                                                        <Button
                                                            variant="ghost"
                                                            style={{ color: '#ef4444', padding: '0.5rem', height: 'auto', backgroundColor: 'transparent' }}
                                                            onClick={() => handleDeleteUser(user.id)}
                                                        >
                                                            <Trash2 size={18} />
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </Card>
            )}

            {activeTab === 'audit' && (
                <Card style={{ borderRadius: '1rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#111827' }}>
                    <div style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <LayoutList size={24} style={{ color: '#3b82f6' }} />
                                    Histórico de Ações
                                </h2>
                                <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.25rem' }}>Monitoramento detalhado de eventos.</p>
                            </div>
                            <Button
                                onClick={fetchLogs}
                                disabled={loadingLogs}
                                style={{
                                    backgroundColor: '#1f2937', border: '1px solid #374151', color: '#ffffff',
                                    display: 'flex', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer'
                                }}
                            >
                                <Clock size={16} style={{ marginRight: '0.5rem' }} />
                                {loadingLogs ? 'Atualizando...' : 'Atualizar Lista'}
                            </Button>
                        </div>

                        <div style={{ borderRadius: '0.75rem', border: '1px solid #374151', overflow: 'hidden', backgroundColor: '#0f172a' }}>
                            <Table>
                                <TableHeader style={{ backgroundColor: '#030712' }}>
                                    <TableRow>
                                        <TableHead style={{ padding: '1.25rem 1.5rem', color: '#ffffff' }}>Data/Hora</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff' }}>Utilizador</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff' }}>Ação</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff' }}>Entidade</TableHead>
                                        <TableHead style={{ padding: '1.25rem 1rem', color: '#ffffff', width: '40%' }}>Detalhes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loadingLogs ? (
                                        <TableRow><TableCell colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Carregando logs...</TableCell></TableRow>
                                    ) : logs.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>Nenhum registo encontrado.</TableCell></TableRow>
                                    ) : logs.map((log) => (
                                        <TableRow key={log.id} style={{ borderBottom: '1px solid #1f2937', backgroundColor: '#111827' }}>
                                            <TableCell style={{ padding: '1rem 1.5rem', color: '#9ca3af', fontSize: '0.875rem', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                                                {new Date(log.createdAt).toLocaleString()}
                                            </TableCell>
                                            <TableCell style={{ padding: '1rem', fontWeight: '500', color: '#ffffff' }}>
                                                {log.user?.email || <span style={{ color: '#6b7280', fontStyle: 'italic' }}>Sistema</span>}
                                            </TableCell>
                                            <TableCell style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em',
                                                    backgroundColor: log.action === 'CREATE' ? 'rgba(16, 185, 129, 0.2)' : log.action === 'UPDATE' ? 'rgba(59, 130, 246, 0.2)' : log.action === 'DELETE' ? 'rgba(239, 68, 68, 0.2)' : '#1f2937',
                                                    color: log.action === 'CREATE' ? '#34d399' : log.action === 'UPDATE' ? '#60a5fa' : log.action === 'DELETE' ? '#f87171' : '#9ca3af',
                                                    border: '1px solid transparent'
                                                }}>
                                                    {log.action === 'CREATE' ? 'CRIOU' :
                                                        log.action === 'UPDATE' ? 'EDITOU' :
                                                            log.action === 'DELETE' ? 'ELIMINOU' :
                                                                log.action === 'BACKUP' ? 'BSCKUP' :
                                                                    log.action === 'LOGIN' ? 'ENTROU' :
                                                                        log.action === 'LOGOUT' ? 'SAIU' :
                                                                            log.action}
                                                </span>
                                            </TableCell>
                                            <TableCell style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: 'bold', color: '#e5e7eb' }}>
                                                {log.entity === 'Invoice' ? 'Fatura' :
                                                    log.entity === 'User' ? 'Utilizador' :
                                                        log.entity === 'Product' ? 'Produto' :
                                                            log.entity === 'Client' ? 'Cliente' :
                                                                log.entity}
                                            </TableCell>
                                            <TableCell style={{ padding: '1rem', fontSize: '0.875rem', color: '#9ca3af', maxWidth: '24rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.details}>
                                                {log.details}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
