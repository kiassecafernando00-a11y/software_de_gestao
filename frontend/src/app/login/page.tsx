'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Lock, Mail, ArrowRight, ShieldCheck, Zap, Server, Monitor, Settings, Printer } from 'lucide-react';
import Link from 'next/link';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useTranslations } from 'next-intl';
import { useSettings } from '@/contexts/SettingsContext';

// Server Config Modal Component
function ServerConfigModal({ onClose }: { onClose: () => void }) {
    const [ip, setIp] = useState('http://localhost:3000');
    const [loading, setLoading] = useState(false);

    async function handleSave() {
        if (!ip) return;
        setLoading(true);
        try {
            if ((window as any).electronAPI) {
                const result = await (window as any).electronAPI.invoke('set-server-url', ip);
                if (!result.success) alert('Erro: ' + result.error);
            } else {
                alert("Esta funcionalidade só funciona no App Desktop.");
            }
        } catch (e: any) {
            alert("Erro: " + e.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleReset() {
        setLoading(true);
        try {
            if ((window as any).electronAPI) {
                await (window as any).electronAPI.invoke('reset-server-mode');
            }
        } catch (e) { }
    }

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '1rem', width: '400px', border: '1px solid #334155' }}>
                <h3 style={{ color: 'white', fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Server size={20} className="text-blue-500" /> Configurar Servidor
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    Conecte este terminal a um servidor Kiasoft existente na rede.
                </p>

                <label style={{ color: '#e2e8f0', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Endereço do Servidor (URL Completa)</label>
                <input
                    type="text"
                    value={ip}
                    onChange={e => setIp(e.target.value)}
                    placeholder="http://192.168.1.50:3000"
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white', marginBottom: '1.5rem' }}
                />

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <Button variant="ghost" onClick={handleReset} style={{ color: '#ef4444' }}>
                        Resetar Local
                    </Button>
                    <Button variant="outline" onClick={onClose} style={{ borderColor: '#334155', color: '#94a3b8' }}>
                        Cancelar
                    </Button>
                    <Button onClick={handleSave} disabled={loading} style={{ background: '#3b82f6', color: 'white' }}>
                        {loading ? 'Salvando...' : 'Conectar'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    const router = useRouter();
    const tAuth = useTranslations('auth');
    const tMark = useTranslations('loginMarketing');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { settings: company } = useSettings();
    const [initialized, setInitialized] = useState<boolean | null>(null);
    const [showServerConfig, setShowServerConfig] = useState(false);

    useEffect(() => {
        fetch('/api/system/init-status', { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                setInitialized(!!data.initialized);
            }).catch(() => setInitialized(false));
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await signIn('credentials', {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                setError('Credenciais inválidas. Verifique seu email e senha.');
                setLoading(false);
            } else {
                router.push('/dashboard');
                router.refresh();
            }
        } catch (err) {
            setError('Ocorreu um erro ao tentar entrar.');
            setLoading(false);
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Inter, sans-serif',
            background: '#2563eb', // Blue Background from image
            padding: '20px'
        }}>
            {showServerConfig && <ServerConfigModal onClose={() => setShowServerConfig(false)} />}

            {/* Language Selector (Floating) */}
            <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 50 }}>
                <LanguageSelector />
            </div>

            {/* Main Card Container */}
            <div style={{
                display: 'flex',
                width: '100%',
                maxWidth: '1000px',
                height: '600px',
                background: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            }}>

                {/* Left Panel - Branding (Blue Gradient) */}
                <div style={{
                    flex: 0.8,
                    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                    padding: '60px',
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ zIndex: 2 }}>
                        {/* Empty top space to balance with footer */}
                    </div>

                    {/* Main Content (User Company Name - BIG) */}
                    <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                        <h1 style={{ fontWeight: '800', fontSize: '2.5rem', letterSpacing: '-1px', textAlign: 'center', marginBottom: '8px' }}>
                            {company?.companyName || 'Minha Empresa'}
                        </h1>
                        <p style={{ opacity: 0.8, fontSize: '1.1rem', fontWeight: '500', textAlign: 'center' }}>
                            Sistema de Gestão Empresarial
                        </p>
                    </div>

                    {/* Footer - Producer Branding (Kiasoft) */}
                    <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.8 }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                DESENVOLVIDO POR
                            </span>
                            <span style={{ fontSize: '1rem', fontWeight: '800', letterSpacing: '-0.4px' }}>
                                Kiasoft
                            </span>
                        </div>

                        {typeof window !== 'undefined' && (window as any).electronAPI && (
                            <button
                                onClick={() => setShowServerConfig(true)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    border: 'none',
                                    padding: '10px 18px',
                                    borderRadius: '12px',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    backdropFilter: 'blur(8px)',
                                    transition: 'background 0.2s',
                                    width: 'fit-content'
                                }}
                                onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)')}
                                onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)')}
                            >
                                <Server size={14} />
                                Configurar Rede
                            </button>
                        )}
                    </div>

                    {/* Background Decorative Elements */}
                    <div style={{
                        position: 'absolute',
                        top: '-10%',
                        right: '-10%',
                        width: '300px',
                        height: '300px',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
                        borderRadius: '50%',
                        zIndex: 1
                    }}></div>
                </div>

                {/* Right Panel - Form (White) */}
                <div style={{
                    flex: 1,
                    padding: '60px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    background: 'white'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1e293b', marginBottom: '8px' }}>
                            Bem-vindo de volta
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                            Faça login para gerir o seu negócio.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="E-mail profissional"
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    padding: '0 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #e2e8f0',
                                    fontSize: '0.95rem',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                        </div>

                        <div style={{ position: 'relative' }}>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Palavra-passe"
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    padding: '0 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #e2e8f0',
                                    fontSize: '0.95rem',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <Link href="/recovery" style={{ fontSize: '0.85rem', color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}>
                                Recuperar Senha?
                            </Link>
                        </div>

                        {error && (
                            <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center' }}>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                height: '48px',
                                background: '#1d4ed8',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'opacity 0.2s'
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.opacity = '0.9')}
                            onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
                        >
                            {loading ? 'A entrar...' : 'Entrar no Sistema'}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
                            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>OU</span>
                            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
                        </div>

                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button
                                type="button"
                                onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                                style={{
                                    flex: 1,
                                    height: '44px',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    background: 'white',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    color: '#1e293b',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    transition: 'background 0.2s'
                                }}
                                onMouseOver={(e) => (e.currentTarget.style.background = '#f8fafc')}
                                onMouseOut={(e) => (e.currentTarget.style.background = 'white')}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                                </svg>
                                Aceder com Google
                            </button>
                        </div>

                        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#64748b', marginTop: '10px' }}>
                            Ainda não tem conta? <Link href="/register" style={{ color: '#3b82f6', fontWeight: 700, textDecoration: 'none' }}>Solicitar Acesso</Link>
                        </p>
                    </form>

                    {/* Admin Options Fail-safe */}
                    {initialized === false && (
                        <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <Link href="/setup" style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>
                                <Settings size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> First-time Setup
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
