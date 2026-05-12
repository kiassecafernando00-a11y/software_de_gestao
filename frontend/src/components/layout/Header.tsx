'use client';

import React from 'react';
import { Bell, User } from 'lucide-react';
import { useSession } from 'next-auth/react';

export function Header() {
    const { data: session } = useSession();

    return (
        <header style={{
            height: '80px',
            backgroundColor: 'rgba(30, 41, 59, 0.7)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2rem',
            position: 'sticky',
            top: 0,
            zIndex: 10
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <h1 style={{ fontSize: '1.125rem', fontWeight: 500, color: '#f8fafc' }}>
                    Bem-vindo, {session?.user?.name || 'Administrador'}
                </h1>
                <span style={{
                    padding: '0.25rem 0.75rem',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                    fontSize: '0.75rem',
                    borderRadius: '9999px',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    fontWeight: 600
                }}>
                    Sistema Online
                </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ position: 'relative', cursor: 'pointer' }}>
                    <Bell size={20} color="#94a3b8" />
                    <span style={{
                        position: 'absolute',
                        top: '-2px',
                        right: '-2px',
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#ef4444',
                        borderRadius: '50%',
                        border: '2px solid #0f172a'
                    }}></span>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    paddingLeft: '1.5rem',
                    borderLeft: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#f8fafc', margin: 0 }}>Empresa Lda</p>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>NIF: 540000000</p>
                    </div>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#1e293b',
                        border: '2px solid #3b82f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <User size={20} color="#3b82f6" />
                    </div>
                </div>
            </div>
        </header>
    );
}
