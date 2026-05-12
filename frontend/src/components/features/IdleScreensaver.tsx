
'use client';

import { useState, useEffect } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

export function IdleScreensaver() {
    const [isIdle, setIsIdle] = useState(false);
    const [time, setTime] = useState(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const clockInterval = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(clockInterval);
    }, []);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        const IDLE_TIMEOUT = 600000; // 10 minutes

        const resetTimer = () => {
            if (isIdle) return;
            clearTimeout(timer);
            timer = setTimeout(() => setIsIdle(true), IDLE_TIMEOUT);
        };

        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        events.forEach(event => document.addEventListener(event, resetTimer));
        resetTimer();

        return () => {
            clearTimeout(timer);
            events.forEach(event => document.removeEventListener(event, resetTimer));
        };
    }, [isIdle]);

    const handleUnlock = () => {
        setIsIdle(false);
    };

    if (!isIdle || !mounted) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            backgroundColor: '#020617', color: 'white', fontFamily: 'Inter, sans-serif'
        }}>
            {/* Dynamic Background */}
            <div style={{
                position: 'absolute', inset: 0, zIndex: -1,
                background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)',
            }} />

            {/* Content Container */}
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem',
                maxWidth: '900px', width: '90%', textAlign: 'center',
                animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                <style jsx>{`
                    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
                `}</style>


                {/* Logo Kiasoft */}
                <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
                    <img
                        src="/kiasoft_logo_main.png"
                        alt="Kiasoft"
                        style={{ height: 'auto', width: '300px', maxWidth: '90%', objectFit: 'contain' }}
                    />
                </div>

                {/* Description Text */}
                <h2 style={{
                    fontSize: '1.1rem', lineHeight: '1.6', color: '#e2e8f0', fontWeight: '500', maxWidth: '700px',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                }}>
                    Kiasoft é um software de facturação moderno, robusto e orientado à<br />
                    conformidade legal, desenvolvido para garantir controlo financeiro,<br />
                    segurança e simplicidade operacional.
                </h2>

                {/* Keywords */}
                <div style={{
                    display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem',
                    margin: '1.5rem 0', padding: '1rem 0',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    width: '100%'
                }}>
                    {['CONFIANÇA', 'AUTORIDADE TÉCNICA', 'CLAREZA', 'ESTABILIDADE', 'LEGALIDADE'].map((word, i) => (
                        <span key={word} style={{
                            fontSize: '1rem', fontWeight: '800', letterSpacing: '1px', color: '#fff',
                            textTransform: 'uppercase', animation: `slideIn 0.5s ease-out ${i * 0.1}s backwards`
                        }}>
                            {word}
                        </span>
                    ))}
                </div>

                {/* Unlock Button */}
                <button
                    onClick={handleUnlock}
                    style={{
                        background: 'white', color: '#0f172a',
                        border: 'none', padding: '1rem 3rem', borderRadius: '50px',
                        fontWeight: '800', fontSize: '0.9rem', letterSpacing: '1px', textTransform: 'uppercase',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem',
                        transition: 'all 0.2s', boxShadow: '0 0 30px rgba(255,255,255,0.1)',
                        marginTop: '1rem'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(255,255,255,0.2)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(255,255,255,0.1)'; }}
                >
                    ACESSAR SISTEMA <ArrowRight size={18} />
                </button>
            </div>

            {/* Footer */}
            <div style={{ position: 'fixed', bottom: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.75rem', lineHeight: '1.5' }}>
                <div style={{ opacity: 0.7, marginBottom: '0.25rem' }}>O Kiasoft é um software de facturação desenvolvido com foco na legalidade, segurança e eficiência.</div>
                <div style={{ fontWeight: '600', color: '#94a3b8' }}>Desenvolvido por Kiaseca Fernando</div>
            </div>
        </div>
    );
}
