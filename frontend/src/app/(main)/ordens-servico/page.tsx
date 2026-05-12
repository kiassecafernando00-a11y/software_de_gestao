'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Plus, Wrench, Calendar, AlertCircle, Search, User, Clipboard, Flag, X, Clock } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';

export default function OrdensServicoPage() {
    const t = useTranslations('serviceOrders');
    const locale = useLocale();
    const [orders, setOrders] = useState<any[]>([]);
    const [clients, setClients] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        clientId: '',
        description: '',
        priority: 'NORMAL',
        deadline: '',
        notes: ''
    });

    useEffect(() => {
        fetchOrders();
        fetch('/api/clients').then(res => res.json()).then(setClients);
    }, []);

    async function fetchOrders() {
        try {
            const res = await fetch('/api/work-orders');
            const data = await res.json();
            if (Array.isArray(data)) {
                setOrders(data);
            } else {
                console.error("Falha ao carregar ordens:", data);
                setOrders([]);
            }
        } catch (error) {
            console.error("Erro de rede:", error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            const res = await fetch('/api/work-orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    items: [{ description: formData.description, quantity: 1 }] // Simplified for MVP
                }),
            });

            if (res.ok) {
                setShowForm(false);
                fetchOrders();
                setFormData({ clientId: '', description: '', priority: 'NORMAL', deadline: '', notes: '' });
            }
        } catch (error) {
            console.error(error);
        }
    }

    // Filter Logic
    const filteredOrders = orders.filter(order =>
        order.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.client?.name && order.client.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        order.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.priority.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Helper for formatting date
    const formatDate = (dateString?: string) => {
        if (!dateString) return '---';
        return new Date(dateString).toLocaleDateString(locale);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.5s ease-out' }}>

            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
                        {t('title')}
                    </h1>
                    <p style={{ color: '#64748b' }}>{t('subtitle')}</p>
                </div>
                {!showForm && (
                    <Button
                        onClick={() => setShowForm(true)}
                        style={{
                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.5)',
                            border: 'none',
                            color: 'white',
                            fontWeight: 600,
                            padding: '0.75rem 1.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            borderRadius: '0.75rem'
                        }}
                    >
                        <Plus size={20} /> {t('newOrder')}
                    </Button>
                )}
            </div>

            {/* Configurable Form Panel with Glassmorphism */}
            {showForm && (
                <div style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '1rem',
                    padding: '2rem',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    animation: 'slideDown 0.3s ease-out'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#60a5fa' }}>
                                <Wrench size={20} />
                            </div>
                            {t('formTitle')}
                        </h3>
                        <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.25rem' }}>
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>

                        {/* Client Select */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>{t('client')}</label>
                            <div style={{ position: 'relative' }}>
                                <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                <select
                                    style={{
                                        width: '100%',
                                        height: '3rem',
                                        paddingLeft: '3rem',
                                        paddingRight: '1rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        background: 'rgba(15, 23, 42, 0.6)',
                                        color: 'white',
                                        appearance: 'none',
                                        outline: 'none',
                                        fontSize: '0.95rem'
                                    }}
                                    value={formData.clientId}
                                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                                    required
                                >
                                    <option value="" style={{ color: '#64748b' }}>{t('selectClient')}</option>
                                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Priority Select */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>{t('priority')}</label>
                            <div style={{ position: 'relative' }}>
                                <Flag size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                <select
                                    style={{
                                        width: '100%',
                                        height: '3rem',
                                        paddingLeft: '3rem',
                                        paddingRight: '1rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        background: 'rgba(15, 23, 42, 0.6)',
                                        color: 'white',
                                        appearance: 'none',
                                        outline: 'none',
                                        fontSize: '0.95rem'
                                    }}
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="LOW">{t('priorities.LOW')}</option>
                                    <option value="NORMAL">{t('priorities.NORMAL')}</option>
                                    <option value="HIGH">{t('priorities.HIGH')}</option>
                                    <option value="URGENT">{t('priorities.URGENT')}</option>
                                </select>
                            </div>
                        </div>

                        {/* Description */}
                        <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>{t('description')}</label>
                            <div style={{ position: 'relative' }}>
                                <Clipboard size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                <Input
                                    placeholder={t('descriptionPlaceholder')}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                    style={{ paddingLeft: '3rem', background: 'rgba(15, 23, 42, 0.6)', borderColor: 'rgba(255,255,255,0.1)', height: '3rem', borderRadius: '0.75rem', color: 'white' }}
                                />
                            </div>
                        </div>

                        {/* Deadline */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>{t('deadline')}</label>
                            <div style={{ position: 'relative' }}>
                                <Calendar size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                <Input
                                    type="date"
                                    value={formData.deadline}
                                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    required
                                    style={{ paddingLeft: '3rem', background: 'rgba(15, 23, 42, 0.6)', borderColor: 'rgba(255,255,255,0.1)', height: '3rem', borderRadius: '0.75rem', color: 'white' }}
                                />
                            </div>
                        </div>

                        {/* Notes */}
                        <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}>{t('notes')}</label>
                            <Input
                                placeholder={t('notesPlaceholder')}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                style={{ background: 'rgba(15, 23, 42, 0.6)', borderColor: 'rgba(255,255,255,0.1)', height: '3rem', borderRadius: '0.75rem', color: 'white' }}
                            />
                        </div>

                        {/* Actions */}
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                            <Button type="button" variant="ghost" onClick={() => setShowForm(false)} style={{ color: '#94a3b8' }}>
                                {t('cancel')}
                            </Button>
                            <Button
                                type="submit"
                                style={{
                                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                    border: 'none',
                                    color: 'white',
                                    fontWeight: 600,
                                    padding: '0 2rem',
                                    borderRadius: '0.75rem',
                                    boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)'
                                }}
                            >
                                {t('save')}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* List / Table */}
            <Card className="border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
                <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        type="text"
                        placeholder={t('searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            paddingLeft: '3rem',
                            height: '3.5rem',
                            borderRadius: '0.75rem',
                            border: '1px solid rgba(255,255,255,0.1)',
                            backgroundColor: 'rgba(15, 23, 42, 0.3)',
                            color: 'white',
                            outline: 'none',
                            fontSize: '0.95rem'
                        }}
                    />
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <Table>
                        <TableHeader style={{ background: 'rgba(0,0,0,0.2)' }}>
                            <TableRow style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <TableHead style={{ color: '#94a3b8' }}>{t('id')}</TableHead>
                                <TableHead style={{ color: '#94a3b8' }}>{t('client')}</TableHead>
                                <TableHead style={{ color: '#94a3b8' }}>{t('description')}</TableHead>
                                <TableHead style={{ color: '#94a3b8' }}>{t('deadline')}</TableHead>
                                <TableHead style={{ color: '#94a3b8' }}>{t('priority')}</TableHead>
                                <TableHead style={{ color: '#94a3b8' }}>{t('status')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="text-center text-slate-500 py-8">Carregando...</TableCell></TableRow>
                            ) : filteredOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} style={{ textAlign: 'center', padding: '4rem 2rem', color: '#64748b' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '50%' }}>
                                                <Clipboard size={32} style={{ opacity: 0.5 }} />
                                            </div>
                                            {t('empty')}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredOrders.map(order => (
                                <TableRow key={order.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }} className="hover:bg-white/5">
                                    <TableCell style={{ fontFamily: 'monospace', color: '#64748b' }}>#{order.id}</TableCell>
                                    <TableCell style={{ fontWeight: 500, color: '#e2e8f0' }}>{order.client.name}</TableCell>
                                    <TableCell style={{ color: '#cbd5e1' }}>{order.description}</TableCell>
                                    <TableCell>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8' }}>
                                            <Calendar size={14} />
                                            {formatDate(order.deadline)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span style={{
                                            fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '100px', fontWeight: 600,
                                            backgroundColor: order.priority === 'URGENT' ? 'rgba(239, 68, 68, 0.15)' : order.priority === 'HIGH' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                                            color: order.priority === 'URGENT' ? '#ef4444' : order.priority === 'HIGH' ? '#f59e0b' : '#60a5fa',
                                            border: `1px solid ${order.priority === 'URGENT' ? 'rgba(239, 68, 68, 0.2)' : order.priority === 'HIGH' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'}`
                                        }}>
                                            {t(`priorities.${order.priority}`)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#94a3b8' }}>
                                            {t(`statuses.${order.status}`)}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
}
