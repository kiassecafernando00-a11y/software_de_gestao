'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { User, Mail, Lock, ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';

export default function RegisterPage() {
    const router = useRouter();
    const { settings } = useSettings();

    // Form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI state
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const [checkingInit, setCheckingInit] = useState(true);
    const [isFirstSetup, setIsFirstSetup] = useState(false);

    // Initial check
    useEffect(() => {
        fetch('/api/system/init-status', { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                setIsFirstSetup(!data.initialized);
                setCheckingInit(false);
            })
            .catch(() => setCheckingInit(false));
    }, []);

    if (checkingInit) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
                <span className="animate-spin block w-8 h-8 border-2 border-slate-600 border-t-blue-500 rounded-full"></span>
            </div>
        );
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        // Basic validation
        if (password !== confirmPassword) {
            setError('As senhas não coincidem');
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Erro ao registrar');
            }

            setSuccess(data.message);
            // Clear form
            setName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');

            // Redirect after delay
            setTimeout(() => {
                router.push('/login');
            }, 3000);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', fontFamily: 'Inter, sans-serif' }}>
                {/* Background Effects */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                    <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)', filter: 'blur(80px)' }} />
                </div>

                <Card style={{ padding: '3rem', maxWidth: '480px', width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', background: 'rgba(30, 41, 59, 0.6)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)' }}>
                        <CheckCircle2 size={40} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginBottom: '0.75rem' }}>Registo Recebido!</h2>
                        <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: 1.6 }}>Sua conta foi criada com sucesso e está <strong>pendente de aprovação</strong>.</p>
                        <p style={{ color: '#64748b', marginTop: '0.75rem', fontSize: '0.9rem' }}>Você será notificado assim que um administrador liberar seu acesso.</p>
                    </div>
                    <Button onClick={() => router.push('/login')} style={{ width: '100%', justifyContent: 'center', height: '3.5rem', fontSize: '1rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', border: 'none' }}>
                        Voltar para Login
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif', background: '#0f172a' }}>

            {/* Background Effects (Global) */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)', filter: 'blur(80px)' }} />
                <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)', filter: 'blur(80px)' }} />
            </div>

            {/* Left Side - Branding (Premium Dark) */}
            <div style={{
                flex: '1.2',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '6rem',
                color: 'white',
                position: 'relative',
                zIndex: 10,
                borderRight: '1px solid rgba(255,255,255,0.05)'
            }} className="hidden lg:flex">

                <div style={{ marginBottom: 'auto' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <Zap size={16} fill="white" />
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>Cadastro Rápido</span>
                    </div>
                </div>

                <div>
                    <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {settings?.logoUrl ? (
                            <img src={settings.logoUrl} alt="Logo" style={{ width: '96px', height: '96px', objectFit: 'contain', borderRadius: '50%', background: 'white', padding: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                        ) : null}
                    </div>

                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: 1.1, marginBottom: '1.5rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Junte-se à<br />Equipa.
                    </h1>
                    <p style={{ fontSize: '1.125rem', color: '#94a3b8', maxWidth: '450px', lineHeight: 1.6 }}>
                        Crie sua conta para acessar o sistema de gestão. Seu cadastro passará por uma análise de segurança antes da liberação.
                    </p>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b' }}>
                        <ShieldCheck size={16} />
                        <span style={{ fontSize: '0.9rem' }}>Todos os dados são criptografados.</span>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2rem', position: 'relative', zIndex: 20 }}>
                <div style={{ width: '100%', maxWidth: '480px' }}>

                    {/* Mobile Header */}
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }} className="lg:hidden">
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'white', marginBottom: '0.5rem' }}>Criar Conta</h2>
                        <p style={{ color: '#94a3b8' }}>Preencha seus dados abaixo.</p>
                    </div>

                    {/* Desktop Header for Form */}
                    <div style={{ textAlign: 'left', marginBottom: '2.5rem' }} className="hidden lg:block">
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'white', marginBottom: '0.5rem' }}>
                            {isFirstSetup ? 'Configuração de Administrador' : 'Criar Nova Conta'}
                        </h2>
                        <p style={{ color: '#94a3b8' }}>
                            {isFirstSetup ? 'Crie a conta mestra para gerir o sistema.' : 'Preencha os dados abaixo para solicitar acesso.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                        {/* Name Field */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: 500 }}>Nome Completo</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                                    <User size={20} />
                                </div>
                                <Input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="Ex: João da Silva"
                                    style={{
                                        paddingLeft: '3rem',
                                        height: '3.5rem',
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        borderColor: 'rgba(255,255,255,0.1)',
                                        color: 'white',
                                        fontSize: '1rem',
                                        borderRadius: '0.75rem'
                                    }}
                                    className="focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
                                />
                            </div>
                        </div>

                        {/* Email Field */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: 500 }}>Email Profissional</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                                    <Mail size={20} />
                                </div>
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="seu@email.com"
                                    style={{
                                        paddingLeft: '3rem',
                                        height: '3.5rem',
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        borderColor: 'rgba(255,255,255,0.1)',
                                        color: 'white',
                                        fontSize: '1rem',
                                        borderRadius: '0.75rem'
                                    }}
                                    className="focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
                                />
                            </div>
                        </div>

                        {/* Passwords Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: 500 }}>Senha</label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                                        <Lock size={20} />
                                    </div>
                                    <Input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        placeholder="••••••"
                                        style={{
                                            paddingLeft: '3rem',
                                            height: '3.5rem',
                                            background: 'rgba(30, 41, 59, 0.5)',
                                            borderColor: 'rgba(255,255,255,0.1)',
                                            color: 'white',
                                            fontSize: '1rem',
                                            borderRadius: '0.75rem'
                                        }}
                                        className="focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: 500 }}>Confirmar</label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                                        <Lock size={20} />
                                    </div>
                                    <Input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        placeholder="••••••"
                                        style={{
                                            paddingLeft: '3rem',
                                            height: '3.5rem',
                                            background: 'rgba(30, 41, 59, 0.5)',
                                            borderColor: 'rgba(255,255,255,0.1)',
                                            color: 'white',
                                            fontSize: '1rem',
                                            borderRadius: '0.75rem'
                                        }}
                                        className="focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
                                    />
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '1rem', borderRadius: '0.75rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '4px', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '50%' }}>
                                    <Zap size={14} color="#ef4444" fill="#ef4444" />
                                </div>
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            style={{
                                height: '3.5rem',
                                fontSize: '1rem',
                                fontWeight: '600',
                                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                color: 'white',
                                justifyContent: 'center',
                                transition: 'all 0.3s ease',
                                borderRadius: '0.75rem',
                                marginTop: '0.5rem',
                                boxShadow: '0 10px 20px -5px rgba(59, 130, 246, 0.4)'
                            }}
                            className="hover:scale-[1.02] active:scale-[0.98]"
                            disabled={loading}
                        >
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div className="animate-spin" style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }}></div>
                                    Processando...
                                </span>
                            ) : (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    Criar Conta <ArrowRight size={20} />
                                </span>
                            )}
                        </Button>
                    </form>

                    <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                            Já tem uma conta aprovada? <Link href="/login" style={{ color: '#60a5fa', fontWeight: 600, textDecoration: 'none' }}>Fazer Login</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
