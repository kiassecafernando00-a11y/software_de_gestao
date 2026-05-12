'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import {
    Lock,
    AlertCircle,
    CheckCircle,
    Calculator,
    ArrowLeft,
    Wallet,
    TrendingUp,
    DollarSign,
    FileText,
    Calendar,
    Clock as ClockIcon
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import styles from './fecho.module.css';

export default function CloseSessionPage() {
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState<any>(null);
    const [declaredTotal, setDeclaredTotal] = useState('');
    const [processing, setProcessing] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetch('/api/cash-session')
            .then(res => res.json())
            .then(data => {
                if (data.session) {
                    setSession(data.session);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleClose = async () => {
        if (!window.confirm('Tem certeza que deseja fechar o caixa? Esta ação não pode ser desfeita.')) return;

        setProcessing(true);
        try {
            const res = await fetch('/api/cash-session/close', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    declaredTotal: Number(declaredTotal) || 0
                })
            });

            if (res.ok) {
                const result = await res.json();
                toast.success(`Caixa fechado com sucesso! Diferença: ${new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(result.difference || 0)}`);
                router.push('/tesouraria');
            } else {
                const data = await res.json();
                toast.error(data.error || 'Erro ao fechar caixa');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao processar fecho');
        } finally {
            setProcessing(false);
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 0 }).format(val);
    };

    if (loading) return <div className={styles.container}>Verificando sessão...</div>;

    if (!session) {
        return (
            <div className={styles.container} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className={styles.conferenceIcon} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', padding: '2rem' }}>
                    <Lock size={64} />
                </div>
                <h1 className={styles.title} style={{ marginTop: '2rem' }}>Nenhum caixa aberto</h1>
                <p className={styles.subtitle}>Não há sessão ativa para fechar neste momento.</p>
                <Link href="/pos" style={{ marginTop: '2rem' }}>
                    <Button variant="primary" size="lg">Ir para Vendas</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <Link href="/tesouraria" className={styles.backBtn}>
                <ArrowLeft size={20} /> Voltar para Tesouraria
            </Link>

            <header className={styles.header}>
                <div className={styles.secureBadge}>
                    <Lock size={14} /> Área Segura
                </div>
                <h1 className={styles.title}>
                    Fechamento de <span className={styles.titleHighlight}>Caixa</span>
                </h1>
                <p className={styles.subtitle}>Confira os valores e encerre seu turno com segurança.</p>
            </header>

            <main style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div className={styles.metricsGrid}>
                    <div className={styles.metricCard}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel}>Fundo de Maneio</span>
                            <div className={styles.metricIcon} style={{ background: 'rgba(30, 64, 175, 0.15)', color: '#3b82f6' }}>
                                <Wallet size={20} />
                            </div>
                        </div>
                        <div className={styles.metricValue}>{formatCurrency(session.initialAmount)} <span style={{ fontSize: '1rem', color: '#64748b' }}>Kz</span></div>
                    </div>

                    <div className={styles.metricCard}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel}>Vendas Total (Bruto)</span>
                            <div className={styles.metricIcon} style={{ background: 'rgba(5, 150, 105, 0.15)', color: '#10b981' }}>
                                <TrendingUp size={20} />
                            </div>
                        </div>
                        <div className={styles.metricValue} style={{ color: '#10b981' }}>{formatCurrency(session.totalIncome)} <span style={{ fontSize: '1rem', color: '#64748b' }}>Kz</span></div>
                    </div>

                    <div className={styles.metricCard} style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel} style={{ color: '#f59e0b' }}>Dinheiro em Gaveta (Líquido)</span>
                            <div className={styles.metricIcon} style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                                <DollarSign size={20} />
                            </div>
                        </div>
                        <div className={styles.metricValue} style={{ color: '#fbbf24' }}>{formatCurrency(session.currentTotal)} <span style={{ fontSize: '1rem', color: '#64748b' }}>Kz</span></div>
                        <p style={{ fontSize: '0.65rem', color: '#78350f', marginTop: '0.5rem' }}>(Fundo + Vendas Cash - Despesas)</p>
                    </div>
                </div>

                <div className={styles.secondaryGrid} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 2fr', gap: '1.5rem', marginBottom: '3rem' }}>
                    <div className={styles.secondaryCard} style={{ borderLeft: '4px solid #ef4444' }}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel}>Despesas (Total)</span>
                            <div style={{ color: '#ef4444' }}><TrendingUp style={{ transform: 'rotate(180deg)' }} size={16} /></div>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                            <div>
                                <span className={styles.secondaryLabel}>Caixa</span>
                                <div style={{ color: '#f87171', fontWeight: '700' }}>{formatCurrency(session.totalExpenseCash)} Kz</div>
                            </div>
                            <div>
                                <span className={styles.secondaryLabel}>Banco</span>
                                <div style={{ fontWeight: '700' }}>{formatCurrency(session.totalExpenseTransfer)} Kz</div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                        <div className={styles.secondaryCard}>
                            <span className={styles.secondaryLabel}>Em Dinheiro</span>
                            <div className={styles.secondaryValue}>{formatCurrency(session.totalIncomeCash)} Kz</div>
                        </div>
                        <div className={styles.secondaryCard}>
                            <span className={styles.secondaryLabel}>Multicaixa</span>
                            <div className={styles.secondaryValue}>{formatCurrency(session.totalIncomeMulticaixa)} Kz</div>
                        </div>
                        <div className={styles.secondaryCard}>
                            <span className={styles.secondaryLabel}>Transferência</span>
                            <div className={styles.secondaryValue}>{formatCurrency(session.totalIncomeTransfer)} Kz</div>
                        </div>
                    </div>
                </div>

                <section className={styles.conferenceSection}>
                    <header className={styles.conferenceHeader}>
                        <div className={styles.conferenceIcon}>
                            <Calculator size={32} />
                        </div>
                        <div>
                            <h2 className={styles.conferenceTitle}>Conferência Final</h2>
                            <p className={styles.conferenceSubtitle}>Insira o valor físico em caixa para validar o fechamento.</p>
                        </div>
                    </header>

                    <div className={styles.conferenceGrid}>
                        <div className={styles.timeInfo}>
                            <div className={styles.infoBox}>
                                <div className={styles.infoLabel}><Calendar size={14} /> Abertura</div>
                                <div className={styles.infoValue}>{new Date(session.startTime).toLocaleDateString('pt-AO')}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(session.startTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                            <div className={styles.infoBox}>
                                <div className={styles.infoLabel}><ClockIcon size={14} /> Fechamento</div>
                                <div className={styles.infoValue}>{new Date().toLocaleDateString('pt-AO')}</div>
                                <div style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: '600' }}>Agora</div>
                            </div>

                            <div className={styles.alertBox} style={{ gridColumn: 'span 2' }}>
                                <AlertCircle size={20} className={styles.alertIcon} />
                                <div className={styles.alertText}>
                                    <strong>Atenção Necessária</strong><br />
                                    Certifique-se de que todas as <strong>despesas e sangrias</strong> foram devidamente lançadas antes de prosseguir com o fechamento. Esta ação é irreversível.
                                </div>
                            </div>
                        </div>

                        <div className={styles.inputSection}>
                            <div className={styles.inputLabel}>Valor Declarado (AOA)</div>
                            <div className={`${styles.inputWrapper} ${isInputFocused ? styles.inputWrapperFocus : ''}`}>
                                <input
                                    type="number"
                                    className={styles.mainInput}
                                    placeholder="0.00"
                                    value={declaredTotal}
                                    onChange={(e) => setDeclaredTotal(e.target.value)}
                                    onFocus={() => setIsInputFocused(true)}
                                    onBlur={() => setIsInputFocused(false)}
                                    autoFocus
                                />
                            </div>

                            <button
                                className={styles.closeButton}
                                onClick={handleClose}
                                disabled={processing}
                            >
                                <CheckCircle size={22} />
                                {processing ? 'A PROCESSAR...' : 'CONFIRMAR E FECHAR'}
                            </button>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
