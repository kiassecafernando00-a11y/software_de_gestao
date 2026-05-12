'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useSession } from 'next-auth/react';

export default function SplashPage() {
    const { data: session } = useSession();
    const destination = session ? '/dashboard' : '/login';

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: 'Inter, sans-serif',
            padding: '2rem',
            position: 'relative',
            overflow: 'hidden',
            isolation: 'isolate'
        }}>
            {/* Corporate Background Image */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: -1,
                backgroundImage: "url('/images/corporate-dashboard.jpg')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
            }}>
                {/* Dark Overlay for Readability */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.90) 100%)'
                }} />
            </div>

            {/* Main Content Grouped in Glass Card */}
            <div style={{
                position: 'relative',
                zIndex: 100,
                maxWidth: '1000px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.5rem',
                marginBottom: '100px', // Ensure clear of footer
                padding: '2.5rem',
                borderRadius: '24px',
                background: 'rgba(15, 23, 42, 0.4)', // Subtle glass background
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>

                {/* Logo Kiasoft */}
                <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
                    <img
                        src="/kiasoft_full_logo_v2.png"
                        alt="Kiasoft"
                        style={{
                            height: 'auto',
                            width: '380px',
                            maxWidth: '100%',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))'
                        }}
                    />
                </div>

                {/* Institutional Description */}
                <p style={{
                    fontSize: '1.25rem',
                    lineHeight: 1.6,
                    color: '#f1f5f9',
                    maxWidth: '800px',
                    fontWeight: 400,
                    textAlign: 'center',
                    textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                }}>
                    Kiasoft é um software de facturação moderno, robusto e orientado à conformidade legal, desenvolvido para garantir controlo financeiro, segurança e simplicidade operacional.
                </p>

                {/* Key Values - Premium Pills */}
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
                    {['CONFIANÇA', 'AUTORIDADE TÉCNICA', 'CLAREZA', 'ESTABILIDADE', 'LEGALIDADE'].map((val) => (
                        <span key={val} style={{
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            color: '#34d399',
                            fontWeight: 700,
                            padding: '0.6rem 1.2rem',
                            background: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            borderRadius: '2rem',
                            backdropFilter: 'blur(5px)',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
                        }}>
                            {val}
                        </span>
                    ))}
                </div>

                {/* Action Button */}
                <div style={{ position: 'relative', zIndex: 10, marginTop: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Link href={destination} style={{
                        position: 'relative',
                        zIndex: 20,
                        background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                        color: 'white',
                        padding: '1rem 3rem',
                        borderRadius: '50px',
                        fontSize: '1.1rem',
                        fontWeight: '700',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4), 0 4px 6px -1px rgba(0, 0, 0, 0.2)',
                        textDecoration: 'none'
                    }}
                        onMouseOver={(e: React.MouseEvent<HTMLAnchorElement>) => {
                            e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 15px 40px rgba(16, 185, 129, 0.5), 0 6px 8px -1px rgba(0, 0, 0, 0.3)';
                        }}
                        onMouseOut={(e: React.MouseEvent<HTMLAnchorElement>) => {
                            e.currentTarget.style.transform = 'scale(1) translateY(0)';
                            e.currentTarget.style.boxShadow = '0 10px 30px rgba(16, 185, 129, 0.4), 0 4px 6px -1px rgba(0, 0, 0, 0.2)';
                        }}
                    >
                        ACESSAR SISTEMA
                        <ArrowRight size={22} />
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <div style={{
                position: 'fixed',
                bottom: '2rem',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#cbd5e1',
                zIndex: 100,
                backdropFilter: 'blur(10px)',
                padding: '1rem',
                borderRadius: '12px',
                background: 'rgba(15, 23, 42, 0.5)'
            }}>
                <p style={{ marginBottom: '0.5rem' }}>O Kiasoft é um software de facturação desenvolvido com foco na legalidade, segurança e eficiência.</p>
                <div style={{ opacity: 0.9, fontWeight: 500 }}>
                    Desenvolvido por <span style={{ color: '#34d399', fontWeight: 700 }}>Kiaseca Fernando</span>
                </div>
            </div>
        </div>
    );
}
