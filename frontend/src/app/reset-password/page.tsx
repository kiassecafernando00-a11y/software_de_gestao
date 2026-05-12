
'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    if (!token) {
        return (
            <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#ef4444', marginBottom: '1rem' }}>Token inválido ou em falta.</div>
                <Link href="/login" style={{ color: '#2563eb', textDecoration: 'underline' }}>Voltar ao Login</Link>
            </div>
        );
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('As senhas não coincidem');
            return;
        }

        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Erro ao redefinir senha');
            }

            setSuccess(true);
            setTimeout(() => {
                router.push('/login');
            }, 3000);

        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div style={{ width: '60px', height: '60px', background: '#dcfce7', borderRadius: '50%', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    <CheckCircle2 size={30} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#0f172a', marginBottom: '0.5rem' }}>Senha Alterada!</h3>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                    A sua senha foi atualizada com sucesso. Redirecionando para o login...
                </p>
                <Link href="/login">
                    <Button style={{ width: '100%', justifyContent: 'center' }}>Ir para Login agora</Button>
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
                <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Nova Senha</label>
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                        <Lock size={18} />
                    </div>
                    <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        style={{ paddingLeft: '3rem', height: '3rem', borderColor: '#e2e8f0' }}
                    />
                </div>
            </div>

            <div>
                <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Confirmar Senha</label>
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                        <Lock size={18} />
                    </div>
                    <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="••••••••"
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
                {loading ? 'A Alterar...' : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        Alterar Senha <ArrowRight size={18} />
                    </span>
                )}
            </Button>
        </form>
    );
}

export default function ResetPasswordPage() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1f5f9', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}>
                <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>Definir Nova Senha</h2>
                        <p style={{ color: '#64748b' }}>Escolha uma nova senha segura para a sua conta.</p>
                    </div>
                    <Suspense fallback={<div>Carregando...</div>}>
                        <ResetPasswordForm />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}
