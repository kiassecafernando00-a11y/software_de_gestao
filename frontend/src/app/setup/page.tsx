'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Zap, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export default function SetupPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        adminName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (formData.password !== formData.confirmPassword) {
            setError('As senhas não coincidem.');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/setup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Erro ao configurar sistema.');
            }

            router.push('/login?setup=success');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Glassmorphism Styles
    const glassCard = {
        backgroundColor: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '1rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    };

    const inputStyle = {
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'white',
        padding: '0.8rem 0.8rem 0.8rem 2.8rem',
        borderRadius: '0.75rem',
        width: '100%',
        outline: 'none',
        fontSize: '0.95rem',
        transition: 'all 0.2s',
    };

    const labelStyle = {
        color: '#94a3b8',
        fontSize: '0.75rem',
        fontWeight: 'bold' as const,
        textTransform: 'uppercase' as const,
        letterSpacing: '0.05em',
        marginBottom: '0.5rem',
        display: 'block'
    };

    return (
        <div
            className="w-full min-h-screen flex items-center justify-center p-4 lg:p-8"
            style={{
                backgroundColor: '#020617',
                backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 50%)',
                fontFamily: 'system-ui, sans-serif'
            }}
        >
            {/* Background Blurs for Depth */}
            <div style={{
                position: 'absolute' as const,
                top: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 0
            }}>
                <div style={{
                    position: 'absolute' as const,
                    top: '-10rem',
                    left: '10%',
                    width: '30rem',
                    height: '30rem',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
                    filter: 'blur(80px)'
                }}></div>
                <div style={{
                    position: 'absolute' as const,
                    bottom: '-10rem',
                    right: '10%',
                    width: '30rem',
                    height: '30rem',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
                    filter: 'blur(80px)'
                }}></div>
            </div>

            {/* Form Container */}
            <div className="relative z-10 w-full max-w-[32rem]">
                <div style={{ ...glassCard, padding: '3rem' }}>
                    {/* Form Header */}
                    <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.75rem',
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '1rem',
                            marginBottom: '1.5rem'
                        }}>
                            <ShieldCheck size={32} style={{ color: '#3b82f6' }} />
                        </div>
                        <h2 style={{
                            fontSize: '2rem',
                            fontWeight: '800',
                            color: 'white',
                            marginBottom: '0.75rem',
                            letterSpacing: '-0.02em'
                        }}>
                            Criar Conta Admin
                        </h2>
                        <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.5' }}>
                            Configure as credenciais do <strong style={{ color: '#e2e8f0' }}>Administrador Principal</strong> para iniciar o sistema.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' as const, gap: '1.5rem' }}>
                        {/* Nome Completo */}
                        <div>
                            <label style={labelStyle}>Nome Completo</label>
                            <div style={{ position: 'relative' as const }}>
                                <User size={20} style={{
                                    position: 'absolute' as const,
                                    left: '0.8rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: '#64748b'
                                }} />
                                <input
                                    name="adminName"
                                    type="text"
                                    required
                                    style={inputStyle}
                                    placeholder="Ex: Administrador"
                                    value={formData.adminName}
                                    onChange={handleChange}
                                    onFocus={(e) => e.target.style.borderColor = 'rgba(59, 130, 246, 0.5)'}
                                    onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label style={labelStyle}>Email (Login)</label>
                            <div style={{ position: 'relative' as const }}>
                                <Mail size={20} style={{
                                    position: 'absolute' as const,
                                    left: '0.8rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: '#64748b'
                                }} />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    style={inputStyle}
                                    placeholder="admin@empresa.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onFocus={(e) => e.target.style.borderColor = 'rgba(59, 130, 246, 0.5)'}
                                    onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>
                        </div>

                        {/* Password Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Senha</label>
                                <div style={{ position: 'relative' as const }}>
                                    <Lock size={20} style={{
                                        position: 'absolute' as const,
                                        left: '0.8rem',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#64748b'
                                    }} />
                                    <input
                                        name="password"
                                        type="password"
                                        required
                                        style={inputStyle}
                                        placeholder="••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        onFocus={(e) => e.target.style.borderColor = 'rgba(59, 130, 246, 0.5)'}
                                        onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={labelStyle}>Confirmar</label>
                                <div style={{ position: 'relative' as const }}>
                                    <Lock size={20} style={{
                                        position: 'absolute' as const,
                                        left: '0.8rem',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#64748b'
                                    }} />
                                    <input
                                        name="confirmPassword"
                                        type="password"
                                        required
                                        style={inputStyle}
                                        placeholder="••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        onFocus={(e) => e.target.style.borderColor = 'rgba(59, 130, 246, 0.5)'}
                                        onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '1rem',
                                borderRadius: '0.75rem',
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                color: '#fca5a5',
                                fontSize: '0.875rem'
                            }}>
                                <Zap size={16} style={{ color: '#ef4444' }} />
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                height: '3rem',
                                background: loading ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.75rem',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                boxShadow: loading ? 'none' : '0 0 30px rgba(59, 130, 246, 0.4)',
                                transition: 'transform 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                opacity: loading ? 0.5 : 1
                            }}
                            onMouseOver={(e) => !loading && (e.currentTarget.style.transform = 'translateY(-2px)')}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {loading ? 'Criando...' : (
                                <>
                                    Começar Agora <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
