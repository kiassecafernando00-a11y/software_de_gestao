
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail, ArrowLeft, Send } from 'lucide-react';

export default function RecoveryPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/recovery', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Erro ao enviar email');
            }

            setSubmitted(true);
        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1f5f9', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}>
                <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>

                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>Recuperar Senha</h2>
                        <p style={{ color: '#64748b' }}>Introduza o seu email para receber um link de recuperação.</p>
                    </div>

                    {!submitted ? (
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Email</label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                                        <Mail size={18} />
                                    </div>
                                    <Input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="seu@email.com"
                                        style={{ paddingLeft: '3rem', height: '3rem', borderColor: '#e2e8f0' }}
                                    />
                                </div>
                            </div>

                            {error && (
                                <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                disabled={loading}
                                style={{
                                    height: '3rem', fontSize: '1rem', fontWeight: '600',
                                    backgroundColor: '#0f172a', color: 'white',
                                    justifyContent: 'center'
                                }}
                            >
                                {loading ? 'A enviar...' : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        Enviar Link <Send size={18} />
                                    </span>
                                )}
                            </Button>
                        </form>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                            <div style={{ width: '60px', height: '60px', background: '#dcfce7', borderRadius: '50%', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <Mail size={30} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#0f172a', marginBottom: '0.5rem' }}>Email Enviado!</h3>
                            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                                Verifique a sua caixa de entrada (e spam) para instruções de como redefinir a sua senha.
                            </p>
                            <Button
                                onClick={() => setSubmitted(false)}
                                variant="outline"
                                style={{ width: '100%', justifyContent: 'center' }}
                            >
                                Tentar outro email
                            </Button>
                        </div>
                    )}

                    <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
                        <Link href="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#475569', fontWeight: '500', textDecoration: 'none' }}>
                            <ArrowLeft size={16} /> Voltar ao Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
