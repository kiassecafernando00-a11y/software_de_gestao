'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Lock, Unlock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function CashSessionManager({ onSessionActive }: { onSessionActive?: (sessionId: string) => void }) {
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState<any>(null);
    const [initialAmount, setInitialAmount] = useState('0');
    const [isOpening, setIsOpening] = useState(false);
    const router = useRouter();

    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        try {
            const res = await fetch('/api/cash-session');
            if (res.ok) {
                const data = await res.json();
                setSession(data.session);
                if (data.session && onSessionActive) {
                    onSessionActive(data.session.id);
                }
            }
        } catch (error) {
            console.error('Failed to check session', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenSession = async () => {
        setIsOpening(true);
        try {
            const res = await fetch('/api/cash-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ initialAmount: Number(initialAmount) })
            });

            if (res.ok) {
                const newSession = await res.json();
                setSession(newSession);
                if (onSessionActive) onSessionActive(newSession.id);
                window.location.reload(); // Reload to ensure all components pick up the change
            } else {
                const err = await res.json();
                alert(err.error || 'Erro ao abrir caixa');
            }
        } catch (error) {
            console.error('Error opening session', error);
            alert('Erro ao abrir caixa');
        } finally {
            setIsOpening(false);
        }
    };

    if (loading) return null;

    if (!session) {
        return (
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(10px)'
            }}>
                <Card style={{
                    width: '400px',
                    padding: '2.5rem',
                    textAlign: 'center',
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '1.5rem',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}>
                    <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
                        <div style={{
                            padding: '1.5rem',
                            borderRadius: '50%',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#EF4444',
                            boxShadow: '0 0 30px rgba(239, 68, 68, 0.2)'
                        }}>
                            <Lock size={40} />
                        </div>
                    </div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '1rem', color: 'white' }}>Caixa Fechado</h2>
                    <p style={{ color: '#94a3b8', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                        É necessário abrir o caixa para iniciar as operações de venda do dia.
                    </p>

                    <div style={{ textAlign: 'left', marginBottom: '2.5rem' }}>
                        <Input
                            label="Fundo de Maneio (KZ)"
                            type="number"
                            value={initialAmount}
                            onChange={(e) => setInitialAmount(e.target.value)}
                            placeholder="0.00"
                            style={{
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                borderColor: 'rgba(255,255,255,0.1)',
                                color: 'white',
                                height: '3.5rem',
                                fontSize: '1.1rem'
                            }}
                        />
                    </div>

                    <Button
                        onClick={handleOpenSession}
                        disabled={isOpening}
                        size="lg"
                        className="w-full"
                        style={{
                            height: '3.5rem',
                            fontSize: '1.1rem',
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                            border: 'none',
                            borderRadius: '0.75rem',
                            fontWeight: 'bold',
                            boxShadow: '0 10px 20px -5px rgba(124, 58, 237, 0.4)'
                        }}
                    >
                        {isOpening ? 'A processar...' : 'Abrir Caixa'}
                    </Button>
                </Card>
            </div>
        );
    }

    return null; // Session is open, render nothing (or a small indicator if needed)
}
