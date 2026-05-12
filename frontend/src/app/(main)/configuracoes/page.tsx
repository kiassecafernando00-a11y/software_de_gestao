'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Save, Building, Shield, Download, FileText, Lock, Upload, AlertTriangle, Trash2, ShieldAlert, Mail, X, CreditCard, Users, DollarSign, Globe, Plus, Settings2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<'general' | 'fiscal' | 'security' | 'smtp' | 'commercial'>('general');

    // General Settings State
    const [formData, setFormData] = useState({
        companyName: '',
        nif: '',
        address: '',
        phone: '',
        email: '',
        bankDetails: '',
        logoUrl: '',
        primaryColor: '#2563eb', // Default Blue
        secondaryColor: '#f59e0b', // Default Amber

        // AGT Fields
        taxRegistrationNumber: '',
        commercialRegistryNumber: '',
        companyCapital: '',
        certificationNumber: '',
        country: 'AO',
        province: 'Luanda',

        // SMTP Fields
        smtpHost: '',
        smtpPort: '',
        smtpUser: '',
        smtpPass: '',
        smtpSecure: false,
        smtpFrom: '',

        // Security
        drawerPin: '',
        drawerPinEnabled: false,
        drawerAutoOpen: true
    });

    // UI State
    const [loading, setLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Audit Log State
    const [logs, setLogs] = useState<any[]>([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Factory Reset State
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [confirmText, setConfirmText] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    const [clearEntities, setClearEntities] = useState(false);
    const router = useRouter();

    const [nextResetDate, setNextResetDate] = useState<string | null>(null);

    // Commercial Settings State
    const [paymentTerms, setPaymentTerms] = useState<any[]>([]);
    const [clientGroups, setClientGroups] = useState<any[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
    const [groupPrices, setGroupPrices] = useState<any[]>([]);
    const [loadingCommercial, setLoadingCommercial] = useState(false);
    const [newTerm, setNewTerm] = useState({ name: '', days: 0 });
    const [newGroup, setNewGroup] = useState({ name: '', discountPct: 0 });

    // Check availability on load
    useEffect(() => {
        fetch('/api/settings').then(res => res.json()).then(data => {
            if (data && data.lastFactoryReset) {
                const lastReset = new Date(data.lastFactoryReset);
                const diffTime = Math.abs(new Date().getTime() - lastReset.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays < 30) {
                    const available = new Date(lastReset);
                    available.setDate(available.getDate() + 30);
                    setNextResetDate(available.toLocaleDateString());
                }
            }
        });
    }, []);

    const handleReset = async () => {
        if (confirmText !== 'ZERAR DADOS') return;

        setResetLoading(true);
        try {
            const res = await fetch('/api/admin/reset-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    confirmation: confirmText,
                    clearEntities: true // Always clear everything as per new requirement
                })
            });

            if (res.ok) {
                toast.success('Sistema reiniciado com sucesso! Você será desconectado.');
                setTimeout(() => { window.location.href = '/register'; }, 1500);
            } else {
                const data = await res.json();
                toast.error('Erro: ' + (data.error || 'Falha ao resetar.') + (data.details ? ' ' + data.details : ''));
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão.');
        } finally {
            setResetLoading(false);
        }
    };

    useEffect(() => {
        // Fetch Settings
        fetch('/api/settings').then(res => res.json()).then(data => {
            if (data && !data.error && Object.keys(data).length > 0) {
                setFormData(prev => ({
                    ...prev,
                    ...data,
                    // Ensure nulls become empty strings to avoid uncontrolled inputs
                    nif: data.nif || '',
                    companyName: data.companyName || '',
                    address: data.address || '',
                    phone: data.phone || '',
                    email: data.email || '',
                    bankDetails: data.bankDetails || '',
                    logoUrl: data.logoUrl || '',
                    primaryColor: data.primaryColor || '#2563eb',
                    secondaryColor: data.secondaryColor || '#f59e0b',
                    taxRegistrationNumber: data.taxRegistrationNumber || '',
                    commercialRegistryNumber: data.commercialRegistryNumber || '',
                    companyCapital: data.companyCapital ? data.companyCapital.toString() : '',
                    certificationNumber: data.certificationNumber || '',
                    country: data.country || 'AO',
                    province: data.province || '',
                    smtpHost: data.smtpHost || '',
                    smtpPort: data.smtpPort || '',
                    smtpUser: data.smtpUser || '',
                    smtpPass: data.smtpPass || '',
                    smtpSecure: data.smtpSecure || false,
                    smtpFrom: data.smtpFrom || '',
                    drawerPin: data.drawerPin || '',
                    drawerPinEnabled: !!data.drawerPinEnabled,
                    drawerAutoOpen: data.drawerAutoOpen !== undefined ? !!data.drawerAutoOpen : true // Default true
                }));
            }
        });
    }, []);

    useEffect(() => {
        if (activeTab === 'security') {
            setLoadingLogs(true);
            fetch('/api/admin/audit')
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setLogs(data);
                    setLoadingLogs(false);
                })
                .catch(() => setLoadingLogs(false));
        }

        if (activeTab === 'commercial') {
            loadCommercialData();
        }
    }, [activeTab]);

    const loadCommercialData = async () => {
        setLoadingCommercial(true);
        try {
            const [termsRes, groupsRes] = await Promise.all([
                fetch('/api/commercial/payment-terms'),
                fetch('/api/commercial/client-groups')
            ]);
            const terms = await termsRes.json();
            const groups = await groupsRes.json();

            if (Array.isArray(terms)) setPaymentTerms(terms);
            if (Array.isArray(groups)) setClientGroups(groups);
        } catch (error) {
            console.error('Error loading commercial data', error);
        } finally {
            setLoadingCommercial(false);
        }
    };

    useEffect(() => {
        if (selectedGroup) {
            fetch(`/api/commercial/price-lists?groupId=${selectedGroup}`)
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setGroupPrices(data);
                });
        }
    }, [selectedGroup]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setSaveStatus('idle');

        try {
            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setSaveStatus('success');
                setTimeout(() => setSaveStatus('idle'), 3000);
            } else {
                setSaveStatus('error');
            }
        } catch (error) {
            setSaveStatus('error');
        } finally {
            setLoading(false);
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const data = new FormData();
        data.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: data
            });
            if (res.ok) {
                const result = await res.json();
                setFormData(prev => ({ ...prev, logoUrl: result.url }));
            }
        } catch (err) {
            console.error('Upload failed', err);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'hsl(var(--color-secondary) / 0.1)', borderRadius: '0.5rem', color: 'hsl(var(--color-secondary))' }}>
                    <Building size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Configurações do Sistema</h1>
                    <p style={{ color: 'hsl(var(--color-text-muted))' }}>Gerencie dados da empresa, segurança e backups.</p>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', gap: '0.5rem' }}>
                {[
                    { id: 'general', label: 'Dados da Empresa', icon: Building },
                    { id: 'security', label: 'Segurança', icon: Shield },
                    { id: 'fiscal', label: 'Fiscal (AGT)', icon: FileText },
                    { id: 'commercial', label: 'Comercial', icon: CreditCard },
                    { id: 'smtp', label: 'Email (SMTP)', icon: Mail }
                ].map((tab: any) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.75rem',
                            color: activeTab === tab.id ? 'white' : '#94a3b8',
                            fontWeight: activeTab === tab.id ? '600' : '500',
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                            background: activeTab === tab.id
                                ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.2) 100%)'
                                : 'transparent',
                            border: activeTab === tab.id
                                ? '1px solid rgba(59, 130, 246, 0.4)'
                                : '1px solid transparent',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            transition: 'all 0.2s ease',
                            boxShadow: activeTab === tab.id ? '0 4px 12px rgba(59, 130, 246, 0.1)' : 'none',
                        }}
                    >
                        <tab.icon size={18} color={activeTab === tab.id ? '#60a5fa' : 'currentColor'} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'general' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

                    {/* Brand Identity Column */}
                    <Card style={{ padding: '2rem', height: 'fit-content', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#3B82F6' }}><Building size={20} /></div>
                            Identidade Visual
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* Logo */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '100%', maxWidth: '200px', aspectRatio: '1/1',
                                    background: 'rgba(15, 23, 42, 0.6)',
                                    borderRadius: '1.5rem',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '2px dashed rgba(255,255,255,0.1)',
                                    overflow: 'hidden',
                                    position: 'relative'
                                }}>
                                    {formData.logoUrl ? (
                                        <>
                                            <img src={formData.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '1rem' }} />
                                            <div
                                                onClick={() => setFormData(prev => ({ ...prev, logoUrl: '' }))}
                                                style={{
                                                    position: 'absolute', top: '10px', right: '10px',
                                                    background: 'rgba(220, 38, 38, 1)', color: 'white',
                                                    padding: '0.4rem', borderRadius: '50%',
                                                    cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.5)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    transition: 'all 0.2s hover:scale-110',
                                                    zIndex: 50
                                                }}
                                                title="Remover Logo"
                                                className="hover:bg-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </div>
                                        </>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', color: '#64748b' }}>
                                            <Building size={48} style={{ opacity: 0.5 }} />
                                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Sem Logo</span>
                                        </div>
                                    )}
                                </div>

                                <label style={{ cursor: 'pointer', width: '100%' }}>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                        background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa',
                                        padding: '0.75rem', borderRadius: '0.75rem',
                                        transition: 'all 0.2s', fontWeight: '600', fontSize: '0.9rem',
                                        border: '1px solid rgba(59, 130, 246, 0.2)'
                                    }} className="hover:bg-blue-500/20">
                                        <Upload size={16} />
                                        <span>Carregar Nova Imagem</span>
                                    </div>
                                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} />
                                </label>
                                <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>Recomendado: 500x500px (PNG, JPG)</p>
                            </div>

                            <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>

                            {/* Colors */}
                            <div>
                                <h4 style={{ color: 'white', fontWeight: '600', marginBottom: '1rem', fontSize: '0.95rem' }}>Cores da Marca</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem', display: 'block' }}>Cor Principal</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                                            <input
                                                type="color"
                                                value={formData.primaryColor || '#2563eb'}
                                                onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                                                style={{ width: '2rem', height: '2rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', background: 'none' }}
                                            />
                                            <span style={{ fontSize: '0.85rem', color: 'white', fontFamily: 'monospace' }}>{formData.primaryColor}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem', display: 'block' }}>Cor Secundária</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                                            <input
                                                type="color"
                                                value={formData.secondaryColor || '#f59e0b'}
                                                onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                                                style={{ width: '2rem', height: '2rem', borderRadius: '0.25rem', border: 'none', cursor: 'pointer', background: 'none' }}
                                            />
                                            <span style={{ fontSize: '0.85rem', color: 'white', fontFamily: 'monospace' }}>{formData.secondaryColor}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Company Details Column */}
                    <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: '#10B981' }}><FileText size={20} /></div>
                                Dados da Empresa
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Nome da Empresa / Razão Social</label>
                                    <Input
                                        value={formData.companyName}
                                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                        placeholder="Ex: Minha Grande Empresa Lda"
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem', fontSize: '1rem', fontWeight: '600' }}
                                    />
                                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>Este nome aparecerá em destaque nos documentos.</p>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div>
                                        <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>NIF</label>
                                        <Input
                                            value={formData.nif}
                                            onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                                            placeholder="000000000"
                                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem', fontFamily: 'monospace' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Telefone Geral</label>
                                        <Input
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="+244 ..."
                                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div>
                                        <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Email Corporativo</label>
                                        <Input
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="contato@empresa.com"
                                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Endereço Completo</label>
                                        <Input
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            placeholder="Rua, Bairro, Cidade, Província"
                                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <label style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'white', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Shield size={16} className="text-emerald-500" />
                                        Coordenadas Bancárias (IBANs)
                                    </label>
                                    <textarea
                                        value={formData.bankDetails || ''}
                                        onChange={(e) => setFormData({ ...formData, bankDetails: e.target.value })}
                                        placeholder={"Banco BAI: AO06 ...\nBanco BFA: AO06 ..."}
                                        style={{
                                            width: '100%', minHeight: '120px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: '0.75rem',
                                            padding: '1rem',
                                            color: 'white',
                                            fontFamily: 'monospace',
                                            outline: 'none',
                                            resize: 'vertical'
                                        }}
                                        className="focus:ring-2 focus:ring-emerald-500/50 transition-all"
                                    />
                                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.75rem' }}>Dica: Use uma linha para cada banco.</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                {saveStatus === 'success' && (
                                    <span style={{ color: '#10b981', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Lock size={18} /> Alterações Guardadas!
                                    </span>
                                )}
                                {saveStatus === 'error' && <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Erro ao salvar.</span>}

                                <Button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                                        color: 'white',
                                        padding: '0 2rem',
                                        height: '3.5rem',
                                        borderRadius: '0.75rem',
                                        fontSize: '1rem',
                                        fontWeight: 'bold',
                                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                                        border: 'none',
                                        minWidth: '200px'
                                    }}
                                >
                                    {loading ? 'Salvando...' : 'Guardar Alterações'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {activeTab === 'fiscal' && (
                <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: '#10B981' }}><FileText size={20} /></div>
                                Dados de Certificação (AGT)
                            </h2>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', marginLeft: '3.5rem' }}>Estas informações são obrigatórias para a emissão de ficheiros SAF-T AO válidos.</p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>NIF / Número de Contribuinte</label>
                                    <Input
                                        value={formData.nif}
                                        onChange={e => setFormData({ ...formData, nif: e.target.value })}
                                        required
                                        placeholder="Ex: 5001297724"
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem', fontFamily: 'monospace' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Registo Comercial</label>
                                    <Input
                                        value={formData.commercialRegistryNumber}
                                        onChange={e => setFormData({ ...formData, commercialRegistryNumber: e.target.value })}
                                        placeholder="Conservatória do Registo Comercial..."
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Capital Social (Kz)</label>
                                    <Input
                                        type="number"
                                        value={formData.companyCapital}
                                        onChange={e => setFormData({ ...formData, companyCapital: e.target.value })}
                                        placeholder="Ex: 100000"
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Moeda Base</label>
                                    <Input
                                        value="AOA (Kwanza)"
                                        disabled
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.05)', color: '#64748b', height: '3rem', cursor: 'not-allowed' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>País (ISO 3166-1 alpha-2)</label>
                                    <Input
                                        value={formData.country}
                                        onChange={e => setFormData({ ...formData, country: e.target.value })}
                                        maxLength={2}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem', textTransform: 'uppercase' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Província / Cidade</label>
                                    <Input
                                        value={formData.province}
                                        onChange={e => setFormData({ ...formData, province: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div style={{ gridColumn: '1 / -1', background: 'rgba(59, 130, 246, 0.1)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                                    <label style={{ color: '#60a5fa', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block', fontWeight: 'bold' }}>Número de Certificação do Software (AGT)</label>
                                    <Input
                                        value={formData.certificationNumber}
                                        onChange={e => setFormData({ ...formData, certificationNumber: e.target.value })}
                                        placeholder="Ex: 000/AGT/2025"
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(59, 130, 246, 0.3)', color: 'white', height: '3rem', fontWeight: 'bold', fontSize: '1.1rem' }}
                                    />
                                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.75rem' }}>
                                        Assim que receber a sua certificação da AGT, insira o número aqui. Ele aparecerá automaticamente em todas as faturas e no ficheiro SAF-T.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <Button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                                    color: 'white',
                                    padding: '0 2rem',
                                    height: '3.5rem',
                                    borderRadius: '0.75rem',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                                    border: 'none',
                                    minWidth: '200px'
                                }}
                            >
                                {loading ? 'A Guardar...' : saveStatus === 'success' ? 'Guardado!' : 'Guardar Configuração'}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            {activeTab === 'smtp' && (
                <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', background: 'rgba(234, 88, 12, 0.1)', borderRadius: '0.5rem', color: '#ea580c' }}><Mail size={20} /></div>
                                Configuração de Email (SMTP)
                            </h2>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', marginLeft: '3.5rem' }}>Configure o servidor de email para envio de notificações e recuperação de senha.</p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Host SMTP</label>
                                    <Input
                                        placeholder="smtp.gmail.com"
                                        value={formData.smtpHost}
                                        onChange={e => setFormData({ ...formData, smtpHost: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Porta</label>
                                    <Input
                                        placeholder="587"
                                        type="number"
                                        value={formData.smtpPort}
                                        onChange={e => setFormData({ ...formData, smtpPort: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Usuário SMTP</label>
                                    <Input
                                        placeholder="seu-email@dominio.com"
                                        value={formData.smtpUser}
                                        onChange={e => setFormData({ ...formData, smtpUser: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Senha SMTP</label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={formData.smtpPass}
                                        onChange={e => setFormData({ ...formData, smtpPass: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                </div>
                                <div style={{ gridColumn: '1 / -1' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <input
                                            type="checkbox"
                                            checked={!!formData.smtpSecure}
                                            onChange={e => setFormData({ ...formData, smtpSecure: e.target.checked })}
                                            style={{ width: '1.25rem', height: '1.25rem', accentColor: '#3b82f6' }}
                                        />
                                        <span style={{ fontSize: '0.9rem', color: 'white' }}>Usar Conexão Segura (SSL - Porta 465)</span>
                                    </label>
                                </div>
                                <div style={{ gridColumn: '1 / -1' }}>
                                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>Remetente (campo From)</label>
                                    <Input
                                        placeholder='"Nome da Empresa" <no-reply@empresa.com>'
                                        value={formData.smtpFrom}
                                        onChange={e => setFormData({ ...formData, smtpFrom: e.target.value })}
                                        style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', height: '3rem' }}
                                    />
                                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem' }}>Opcional. Se vazio, o sistema usará o Usuário SMTP.</p>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <Button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                                    color: 'white',
                                    padding: '0 2rem',
                                    height: '3.5rem',
                                    borderRadius: '0.75rem',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                                    border: 'none',
                                    minWidth: '200px'
                                }}
                            >
                                {loading ? 'A Guardar...' : saveStatus === 'success' ? 'Guardado!' : 'Guardar Configuração'}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            {activeTab === 'commercial' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>

                        {/* Payment Terms Section */}
                        <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#3b82f6' }}><CreditCard size={20} /></div>
                                    Condições de Pagamento
                                </h3>
                            </div>

                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem', display: 'block' }}>Nome (ex: 30 dias)</label>
                                        <Input
                                            value={newTerm.name}
                                            onChange={e => setNewTerm({ ...newTerm, name: e.target.value })}
                                            style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                        />
                                    </div>
                                    <div style={{ width: '80px' }}>
                                        <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem', display: 'block' }}>Dias</label>
                                        <Input
                                            type="number"
                                            value={newTerm.days}
                                            onChange={e => setNewTerm({ ...newTerm, days: parseInt(e.target.value) })}
                                            style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                        />
                                    </div>
                                    <Button onClick={async () => {
                                        if (!newTerm.name) return;
                                        await fetch('/api/commercial/payment-terms', {
                                            method: 'POST',
                                            body: JSON.stringify(newTerm)
                                        });
                                        setNewTerm({ name: '', days: 0 });
                                        loadCommercialData();
                                    }} style={{ background: '#2563eb', color: 'white' }}><Plus size={18} /></Button>
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <TableHead style={{ color: '#94a3b8' }}>Nome</TableHead>
                                        <TableHead style={{ color: '#94a3b8' }}>Vencimento</TableHead>
                                        <TableHead style={{ color: '#94a3b8', textAlign: 'right' }}>Acções</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paymentTerms.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Nenhum prazo configurado.</TableCell>
                                        </TableRow>
                                    ) : paymentTerms.map(term => (
                                        <TableRow key={term.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <TableCell style={{ color: 'white', fontWeight: '500' }}>{term.name}</TableCell>
                                            <TableCell style={{ color: '#94a3b8' }}>{term.days} dias</TableCell>
                                            <TableCell style={{ textAlign: 'right' }}>
                                                <Button variant="ghost" size="sm" onClick={async () => {
                                                    if (!window.confirm('Eliminar esta condição?')) return;
                                                    await fetch(`/api/commercial/payment-terms/${term.id}`, { method: 'DELETE' });
                                                    loadCommercialData();
                                                }} style={{ color: '#ef4444' }}><Trash2 size={16} /></Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>

                        {/* Client Groups Section */}
                        <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '0.5rem', color: '#10b981' }}><Users size={20} /></div>
                                    Grupos de Clientes
                                </h3>
                            </div>

                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem', display: 'block' }}>Nome do Grupo (ex: VIP)</label>
                                        <Input
                                            value={newGroup.name}
                                            onChange={e => setNewGroup({ ...newGroup, name: e.target.value })}
                                            style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                        />
                                    </div>
                                    <div style={{ width: '100px' }}>
                                        <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.25rem', display: 'block' }}>Desconto %</label>
                                        <Input
                                            type="number"
                                            value={newGroup.discountPct}
                                            onChange={e => setNewGroup({ ...newGroup, discountPct: parseFloat(e.target.value) })}
                                            style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                        />
                                    </div>
                                    <Button onClick={async () => {
                                        if (!newGroup.name) return;
                                        await fetch('/api/commercial/client-groups', {
                                            method: 'POST',
                                            body: JSON.stringify(newGroup)
                                        });
                                        setNewGroup({ name: '', discountPct: 0 });
                                        loadCommercialData();
                                    }} style={{ background: '#10b981', color: 'white' }}><Plus size={18} /></Button>
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <TableHead style={{ color: '#94a3b8' }}>Nome</TableHead>
                                        <TableHead style={{ color: '#94a3b8' }}>Desconto</TableHead>
                                        <TableHead style={{ color: '#94a3b8', textAlign: 'right' }}>Acções</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {clientGroups.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Nenhum grupo configurado.</TableCell>
                                        </TableRow>
                                    ) : clientGroups.map(group => (
                                        <TableRow
                                            key={group.id}
                                            onClick={() => setSelectedGroup(group.id)}
                                            style={{
                                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                                cursor: 'pointer',
                                                background: selectedGroup === group.id ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
                                            }}
                                        >
                                            <TableCell style={{ color: 'white', fontWeight: '500' }}>{group.name}</TableCell>
                                            <TableCell style={{ color: '#10b981' }}>{group.discountPct}%</TableCell>
                                            <TableCell style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedGroup(group.id); }} style={{ color: '#60a5fa' }}><Settings2 size={16} /></Button>
                                                    <Button variant="ghost" size="sm" onClick={async (e) => {
                                                        e.stopPropagation();
                                                        if (!window.confirm('Eliminar este grupo?')) return;
                                                        await fetch(`/api/commercial/client-groups/${group.id}`, { method: 'DELETE' });
                                                        if (selectedGroup === group.id) setSelectedGroup(null);
                                                        loadCommercialData();
                                                    }} style={{ color: '#ef4444' }}><Trash2 size={16} /></Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </div>

                    {/* Price List Management (Dynamic based on selected group) */}
                    {selectedGroup && (
                        <Card style={{ padding: '2rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#3b82f6' }}><DollarSign size={20} /></div>
                                        Tabela de Preços: {clientGroups.find(g => g.id === selectedGroup)?.name}
                                    </h3>
                                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.25rem' }}>Configure preços específicos para produtos/serviços neste grupo. Se não definido, o sistema usará o preço padrão (+ desconto do grupo se aplicável).</p>
                                </div>
                                <Button variant="ghost" onClick={() => setSelectedGroup(null)} style={{ color: '#94a3b8' }}><X size={20} /></Button>
                            </div>

                            <p style={{ color: '#64748b', fontStyle: 'italic', textAlign: 'center', padding: '2rem', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '1rem' }}>
                                Funcionalidade de edição de preços individuais por grupo em desenvolvimento. <br />
                                <span style={{ fontSize: '0.8rem' }}>Dica: Os descontos globais do grupo ({clientGroups.find(g => g.id === selectedGroup)?.discountPct}%) já são aplicados automaticamente no POS.</span>
                            </p>
                        </Card>
                    )}
                </div>
            )}

            {activeTab === 'security' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Backup Section */}
                    <Card style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.1), rgba(16, 185, 129, 0.05))', border: '1px solid rgba(34, 211, 238, 0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#22d3ee', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ padding: '0.5rem', background: 'rgba(34, 211, 238, 0.1)', borderRadius: '0.5rem', color: '#22d3ee' }}><Shield size={20} /></div>
                                    Módulo Avançado de Segurança
                                </h2>
                                <p style={{ fontSize: '0.9rem', color: '#ecfdf5', maxWidth: '600px' }}>
                                    Acesse o painel centralizado para Gerenciar Backups, Restaurar o Sistema, Configurar Sincronização em Rede e visualizar Logs de Auditoria.
                                </p>
                            </div>
                            <Button onClick={() => router.push('/admin/seguranca')}
                                style={{
                                    background: '#0891b2', color: 'white', border: 'none',
                                    display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 2rem', borderRadius: '0.75rem', fontWeight: 'bold',
                                    boxShadow: '0 4px 12px rgba(8, 145, 178, 0.4)'
                                }}>
                                <Shield size={18} /> Aceder Módulo de Segurança
                            </Button>
                        </div>
                    </Card>

                    {/* Secure Drawer Section */}
                    <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(236, 72, 153, 0.1)', borderRadius: '0.5rem', color: '#ec4899' }}><Lock size={20} /></div>
                            Segurança de Caixa (POS)
                        </h2>

                        <div style={{ padding: '1.5rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', background: 'rgba(0,0,0,0.2)' }}>
                            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.drawerAutoOpen !== false} // Default true
                                        onChange={e => setFormData({ ...formData, drawerAutoOpen: e.target.checked })}
                                        style={{ width: '1.25rem', height: '1.25rem', accentColor: '#10b981' }}
                                    />
                                    <span style={{ fontWeight: '600', color: 'white' }}>Abrir gaveta automaticamente após venda</span>
                                </label>
                                <p style={{ marginLeft: '2rem', marginTop: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>Se desativado, o sistema não tentará abrir a gaveta nem solicitará PIN.</p>
                            </div>

                            <div style={{ marginBottom: '1.5rem', opacity: formData.drawerAutoOpen === false ? 0.5 : 1, pointerEvents: formData.drawerAutoOpen === false ? 'none' : 'auto' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', marginBottom: '1rem' }}>
                                    <input
                                        type="checkbox"
                                        checked={!!formData.drawerPinEnabled}
                                        onChange={e => setFormData({ ...formData, drawerPinEnabled: e.target.checked })}
                                        style={{ width: '1.25rem', height: '1.25rem', accentColor: '#10b981' }}
                                    />
                                    <span style={{ fontWeight: '500', color: 'white' }}>Exigir PIN para abrir gaveta automaticamente após venda</span>
                                </label>

                                {formData.drawerPinEnabled && (
                                    <div style={{ marginLeft: '2rem', marginTop: '1rem' }}>
                                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#94a3b8', marginBottom: '0.5rem' }}>PIN de Abertura (4 Dígitos)</label>
                                        <Input
                                            type="text"
                                            maxLength={4}
                                            placeholder="0000"
                                            value={formData.drawerPin}
                                            onChange={e => {
                                                const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                                setFormData({ ...formData, drawerPin: val });
                                            }}
                                            style={{
                                                maxWidth: '200px', fontSize: '1.5rem', letterSpacing: '0.5rem', textAlign: 'center', fontWeight: 'bold',
                                                background: 'rgba(0,0,0,0.4)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', height: '4rem'
                                            }}
                                        />
                                        <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                                            Este PIN será solicitado ao operador antes da gaveta abrir após uma venda.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <Button onClick={handleSubmit} disabled={loading} style={{
                                    background: saveStatus === 'success' ? '#10b981' : '#3b82f6', color: 'white', border: 'none', fontWeight: 'bold'
                                }}>
                                    {loading ? 'Salvando...' : saveStatus === 'success' ? 'Salvo!' : 'Salvar Alteração'}
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Audit Logs Section */}
                    <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', color: '#fff' }}><FileText size={20} /></div>
                            Histórico de Auditoria
                        </h2>
                        <div className="overflow-hidden rounded-lg border border-slate-700">
                            <Table>
                                <TableHeader className="bg-slate-900 border-b border-slate-700">
                                    <TableRow className="border-slate-700 hover:bg-slate-900">
                                        <TableHead className="text-slate-300">Data/Hora</TableHead>
                                        <TableHead className="text-slate-300">Ação</TableHead>
                                        <TableHead className="text-slate-300">Entidade</TableHead>
                                        <TableHead className="text-slate-300">Detalhes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loadingLogs ? (
                                        <TableRow className="border-slate-800"><TableCell colSpan={4} className="text-center py-4 text-slate-400">Carregando logs...</TableCell></TableRow>
                                    ) : logs.length === 0 ? (
                                        <TableRow className="border-slate-800"><TableCell colSpan={4} className="text-center py-4 text-slate-500">Nenhuma atividade registrada.</TableCell></TableRow>
                                    ) : (
                                        logs.map((log) => (
                                            <TableRow key={log.id} className="border-slate-800 hover:bg-slate-800/30">
                                                <TableCell className="text-slate-400 font-mono text-xs">{new Date(log.createdAt).toLocaleString()}</TableCell>
                                                <TableCell>
                                                    <span style={{
                                                        padding: '0.25rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold',
                                                        backgroundColor: log.action === 'BACKUP' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                                        color: log.action === 'BACKUP' ? '#34d399' : '#60a5fa'
                                                    }}>
                                                        {log.action}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="font-medium text-slate-200">{log.entity}</TableCell>
                                                <TableCell className="text-slate-500 text-sm">{log.details}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>

                    {/* Maintenance Zone (Data Repair) */}
                    <Card style={{ padding: '2rem', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.5rem', color: '#3b82f6' }}><ShieldAlert size={20} /></div>
                            Manutenção de Dados
                        </h2>
                        <div style={{ background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: '1rem', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h4 style={{ fontWeight: 'bold', color: 'white' }}>Reorganizar Histórico Financeiro</h4>
                                <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: '600px', marginTop: '0.5rem' }}>
                                    Utilize esta ferramenta após migrar dados de versões antigas. Ela irá:
                                    <br />1. Corrigir métodos de pagamento não definidos;
                                    <br />2. Recalcular toda a contabilidade dos caixas passados (Aplicando a regra de Saída Física).
                                </p>
                            </div>
                            <Button
                                onClick={async () => {
                                    if (!window.confirm('ATENÇÃO: Isso pode levar alguns minutos. O sistema irá reprocessar todas as sessões de caixa do histórico para garantir que os valores "Em Gaveta" estejam corretos. Deseja continuar?')) return;
                                    try {
                                        const res = await fetch('/api/admin/reorganize', { method: 'POST' });
                                        const data = await res.json();
                                        toast.success(data.message || 'Processo concluído com sucesso.');
                                        setTimeout(() => window.location.reload(), 1500);
                                    } catch (e) {
                                        toast.error('Erro ao processar.');
                                    }
                                }}
                                style={{ background: '#2563eb', color: 'white', fontWeight: 'bold' }}
                            >
                                Executar Correção
                            </Button>
                        </div>
                    </Card>

                    {/* Danger Zone */}
                    <div style={{ border: '1px solid rgba(220, 38, 38, 0.3)', borderRadius: '1rem', overflow: 'hidden', background: '#1e293b' }}>
                        <div style={{ background: 'rgba(220, 38, 38, 0.1)', padding: '1rem', borderBottom: '1px solid rgba(220, 38, 38, 0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <ShieldAlert className="text-red-500" size={20} />
                            <h3 className="font-bold text-red-500">Zona de Perigo (Admin)</h3>
                        </div>

                        <div style={{ padding: '1.5rem' }}>
                            <div className="flex items-start justify-between gap-6">
                                <div>
                                    <h4 className="font-bold text-white mb-1">Reset de Fábrica (Zerar Dados)</h4>
                                    <p className="text-sm text-slate-400 mb-2">
                                        Esta acção <strong className="text-red-500">APAGARÁ PERMANENTEMENTE</strong> todas as facturas, transações, sessões de caixa e logs.
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Use isto apenas antes do lançamento oficial para limpar dados de teste. Clientes, Produtos e Utilizadores serão mantidos.
                                    </p>
                                </div>
                                {nextResetDate ? (
                                    <div className="text-right">
                                        <Button disabled className="bg-slate-700 text-slate-400 cursor-not-allowed">
                                            <Lock size={18} className="mr-2" />
                                            Bloqueado
                                        </Button>
                                        <p className="text-xs text-red-500 mt-1 font-bold">
                                            Disponível em: {nextResetDate}
                                        </p>
                                    </div>
                                ) : (
                                    <Button
                                        onClick={() => setShowResetConfirm(true)}
                                        className="bg-red-600 hover:bg-red-700 text-white shrink-0 border-none font-bold shadow-lg shadow-red-900/20"
                                    >
                                        <Trash2 size={18} className="mr-2" />
                                        Apagar Tudo
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>


                    {/* Confirmation Modal */}
                    {showResetConfirm && (
                        <div style={{
                            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.7)',
                            backdropFilter: 'blur(5px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            zIndex: 9999, padding: '1rem'
                        }}>
                            <div style={{
                                backgroundColor: '#fff',
                                borderRadius: '20px',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                maxWidth: '32rem', width: '100%',
                                padding: '2.5rem',
                                border: '1px solid #e2e8f0',
                                fontFamily: "'Inter', sans-serif"
                            }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '2rem' }}>
                                    <div style={{
                                        width: '80px', height: '80px',
                                        backgroundColor: '#FEF2F2',
                                        borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        marginBottom: '1.5rem',
                                        border: '4px solid #FEE2E2'
                                    }}>
                                        <AlertTriangle size={40} color="#DC2626" />
                                    </div>
                                    <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#0F172A', marginBottom: '0.5rem' }}>
                                        Tem a certeza absoluta?
                                    </h2>
                                    <p style={{ color: '#64748B', fontSize: '1.125rem', lineHeight: '1.6' }}>
                                        Esta acção <strong>não pode</strong> ser desfeita. Isso excluirá permanentemente todos os registos.
                                    </p>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    {/* Checkbox Card */}
                                    <div style={{
                                        backgroundColor: '#FEF2F2',
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        border: '1px solid #FECACA',
                                        cursor: 'pointer'
                                    }} onClick={() => setClearEntities(!clearEntities)}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', pointerEvents: 'none' }}>
                                            <input
                                                type="checkbox"
                                                checked={clearEntities}
                                                onChange={(e) => setClearEntities(e.target.checked)}
                                                style={{ width: '24px', height: '24px', accentColor: '#DC2626', cursor: 'pointer' }}
                                            />
                                            <div style={{ textAlign: 'left' }}>
                                                <span style={{ display: 'block', fontSize: '1rem', fontWeight: 'bold', color: '#7F1D1D' }}>
                                                    Excluir Dados Mestres
                                                </span>
                                                <span style={{ fontSize: '0.875rem', color: '#991B1B' }}>
                                                    Apagar também Clientes, Fornecedores e Produtos?
                                                </span>
                                            </div>
                                        </label>
                                    </div>

                                    {/* Input Field */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#334155', marginBottom: '0.5rem', textAlign: 'left' }}>
                                            Digite <span style={{ fontWeight: 'bold', color: '#0F172A', backgroundColor: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>ZERAR DADOS</span> para confirmar:
                                        </label>
                                        <input
                                            type="text"
                                            value={confirmText}
                                            onChange={(e) => setConfirmText(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '1rem',
                                                textAlign: 'center',
                                                fontSize: '1.25rem',
                                                fontWeight: 'bold',
                                                letterSpacing: '0.1em',
                                                border: '2px solid #CBD5E1',
                                                borderRadius: '12px',
                                                outline: 'none',
                                                textTransform: 'uppercase'
                                            }}
                                            placeholder="ZERAR DADOS"
                                        />
                                    </div>

                                    {/* Action Buttons Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: '1rem' }}>
                                        {/* CANCEL BUTTON (GREEN) */}
                                        <button
                                            onClick={() => setShowResetConfirm(false)}
                                            disabled={resetLoading}
                                            style={{
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
                                                padding: '1.5rem',
                                                borderRadius: '16px',
                                                border: '2px solid #22c55e', // Green-500
                                                backgroundColor: '#16a34a', // Green-600
                                                color: 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                boxShadow: '0 10px 15px -3px rgba(34, 197, 94, 0.2)'
                                            }}
                                            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#15803d'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#16a34a'; e.currentTarget.style.transform = 'translateY(0)'; }}
                                        >
                                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '50%' }}>
                                                <X size={24} color="white" />
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                                <span style={{ display: 'block', fontWeight: 'bold', letterSpacing: '2px', fontSize: '0.875rem', marginBottom: '4px', textTransform: 'uppercase' }}>
                                                    CANCELAR
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: '#dcfce7', fontWeight: '500' }}>
                                                    Manter dados
                                                </span>
                                            </div>
                                        </button>

                                        {/* CONFIRM BUTTON (RED) */}
                                        <button
                                            disabled={confirmText !== 'ZERAR DADOS' || resetLoading}
                                            onClick={handleReset}
                                            style={{
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
                                                padding: '1.5rem',
                                                borderRadius: '16px',
                                                border: '2px solid #ef4444', // Red-500
                                                backgroundColor: '#dc2626', // Red-600
                                                color: 'white',
                                                cursor: confirmText !== 'ZERAR DADOS' || resetLoading ? 'not-allowed' : 'pointer',
                                                opacity: confirmText !== 'ZERAR DADOS' || resetLoading ? 0.5 : 1,
                                                transition: 'all 0.2s ease',
                                                boxShadow: '0 10px 15px -3px rgba(220, 38, 38, 0.2)'
                                            }}
                                            onMouseOver={(e) => { if (confirmText === 'ZERAR DADOS' && !resetLoading) { e.currentTarget.style.backgroundColor = '#b91c1c'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
                                            onMouseOut={(e) => { if (confirmText === 'ZERAR DADOS' && !resetLoading) { e.currentTarget.style.backgroundColor = '#dc2626'; e.currentTarget.style.transform = 'translateY(0)'; } }}
                                        >
                                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '50%' }}>
                                                {resetLoading ? <div style={{ width: '24px', height: '24px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : <Trash2 size={24} color="white" />}
                                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                                <span style={{ display: 'block', fontWeight: 'bold', letterSpacing: '2px', fontSize: '0.875rem', marginBottom: '4px', textTransform: 'uppercase' }}>
                                                    CONFIRMAR
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: '#fee2e2', fontWeight: '500' }}>
                                                    Apagar tudo
                                                </span>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )
            }
        </div >
    );
}
