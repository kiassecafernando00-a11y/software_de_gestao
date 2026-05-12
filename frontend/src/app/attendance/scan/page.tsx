'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { attendanceDB } from '@/lib/attendanceDB';

type State = 'loading' | 'success' | 'error' | 'invalid' | 'offline';

export default function AttendanceScanPage() {
    const searchParams = useSearchParams();
    const [state, setState] = useState<State>('loading');
    const [message, setMessage] = useState('');
    const [employee, setEmployee] = useState<any>(null);
    const [isOnline, setIsOnline] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);
    const [swStatus, setSwStatus] = useState('');

    // Monitor online/offline status
    useEffect(() => {
        const updateOnlineStatus = () => {
            setIsOnline(navigator.onLine);
            console.log('📡 Network status:', navigator.onLine ? 'ONLINE' : 'OFFLINE');
        };

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);

        updateOnlineStatus();

        return () => {
            window.removeEventListener('online', updateOnlineStatus);
            window.removeEventListener('offline', updateOnlineStatus);
        };
    }, []);

    // Register Service Worker with detailed logging
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            console.log('🔧 Registering Service Worker...');
            setSwStatus('Registering...');

            navigator.serviceWorker.register('/sw.js', { scope: '/' })
                .then(registration => {
                    console.log('✅ Service Worker registered successfully');
                    console.log('   Scope:', registration.scope);
                    console.log('   Active:', !!registration.active);
                    console.log('   Installing:', !!registration.installing);
                    console.log('   Waiting:', !!registration.waiting);

                    setSwStatus(`✅ Registered (${registration.active ? 'Active' : 'Pending'})`);

                    // Listen for controller change
                    navigator.serviceWorker.addEventListener('controllerchange', () => {
                        console.log('🔄 Service Worker controller changed');
                        setSwStatus('✅ Active');
                    });

                    // Check if SW is already controlling
                    if (navigator.serviceWorker.controller) {
                        console.log('✅ SW already controlling page');
                        setSwStatus('✅ Active & Controlling');
                    }
                })
                .catch(error => {
                    console.error('❌ SW registration failed:', error);
                    setSwStatus(`⚠️ Offline mode limited`);
                });

            // Listen for SW messages
            navigator.serviceWorker.addEventListener('message', (event) => {
                console.log('📨 Message from SW:', event.data);
            });
        } else {
            console.warn('⚠️ Service Workers not supported - fallback to online-only mode');
            setSwStatus('⚠️ Online Only');
        }
    }, []);

    // Update pending count
    useEffect(() => {
        const updatePendingCount = async () => {
            try {
                const count = await attendanceDB.count();
                setPendingCount(count);
                if (count > 0) {
                    console.log(`💾 ${count} registros pendentes`);
                }
            } catch (error) {
                // Silently fail - just set to 0
                setPendingCount(0);
            }
        };

        updatePendingCount();
        const interval = setInterval(updatePendingCount, 5000);

        return () => clearInterval(interval);
    }, []);


    // Process QR scan
    useEffect(() => {
        async function processQRScan() {
            try {
                const data = searchParams.get('data');
                const type = searchParams.get('type');
                const auto = searchParams.get('auto');
                const error = searchParams.get('error');

                console.log('🔍 QR Scan Data:', { data: data?.substring(0, 50), type, auto });

                if (error) {
                    setState('error');
                    setMessage(error === 'invalid' ? 'QR Code inválido' : 'Erro no servidor');
                    return;
                }

                if (!data || !type) {
                    setState('invalid');
                    setMessage('Dados do QR Code faltando');
                    return;
                }

                let parsedEmployee;
                try {
                    parsedEmployee = JSON.parse(data);
                    console.log('✅ Employee parsed:', parsedEmployee.name);
                } catch (e) {
                    setState('invalid');
                    setMessage('Dados do QR Code inválidos');
                    return;
                }

                setEmployee(parsedEmployee);

                if (auto === 'true') {
                    await registerAttendance(parsedEmployee.employeeId, type as 'CHECK_IN' | 'CHECK_OUT');
                }
            } catch (err) {
                console.error('Error processing QR scan:', err);
                setState('error');
                setMessage('Erro ao processar QR Code');
            }
        }

        processQRScan();
    }, [searchParams]);

    async function registerAttendance(employeeId: string, type: 'CHECK_IN' | 'CHECK_OUT') {
        setState('loading');
        console.log(`📝 Attempting ${type} for employee:`, employeeId);

        try {
            const res = await fetch('/api/attendance/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId,
                    type,
                    timestamp: new Date().toISOString(),
                    device: 'Mobile'
                })
            });

            const result = await res.json();
            console.log('📬 Response:', result);

            if (res.ok) {
                if (result.offline) {
                    setState('offline');
                    setMessage(type === 'CHECK_IN'
                        ? '⏳ Entrada salva LOCALMENTE! Será sincronizada quando o servidor voltar online.'
                        : '⏳ Saída salva LOCALMENTE! Será sincronizada quando o servidor voltar online.');
                } else {
                    setState('success');
                    setMessage(type === 'CHECK_IN' ? '✅ Entrada registrada com sucesso!' : '✅ Saída registrada com sucesso!');
                }
            } else {
                setState('error');
                setMessage(result.error || result.message || 'Erro ao registrar');
            }
        } catch (err) {
            console.error('❌ Registration error:', err);
            setState('error');
            setMessage('Erro de conexão. Verifique sua internet.');
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{
                background: 'white',
                borderRadius: '20px',
                padding: '40px',
                maxWidth: '500px',
                width: '100%',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h1 style={{
                        fontSize: '28px',
                        fontWeight: 'bold',
                        color: '#1f2937',
                        marginBottom: '10px',
                        margin: 0
                    }}>
                        REGISTRO DE PONTO
                    </h1>
                    <div style={{ color: '#64748b', fontSize: '14px', marginTop: '10px' }}>
                        {new Date().toLocaleString('pt-PT', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </div>

                    {/* SW Status - Debug Info */}
                    <div style={{
                        marginTop: '10px',
                        padding: '5px 10px',
                        borderRadius: '8px',
                        background: '#f3f4f6',
                        fontSize: '11px',
                        color: '#6b7280'
                    }}>
                        SW: {swStatus}
                    </div>

                    {/* Online/Offline Indicator */}
                    <div style={{
                        marginTop: '10px',
                        padding: '5px 15px',
                        borderRadius: '20px',
                        display: 'inline-block',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: isOnline ? '#d1fae5' : '#fee2e2',
                        color: isOnline ? '#065f46' : '#991b1b'
                    }}>
                        {isOnline ? '🟢 Online' : '🔴 Offline'}
                    </div>

                    {/* Pending Count */}
                    {pendingCount > 0 && (
                        <div style={{
                            marginTop: '10px',
                            padding: '8px 15px',
                            borderRadius: '12px',
                            background: '#fef3c7',
                            color: '#92400e',
                            fontSize: '13px',
                            fontWeight: '600'
                        }}>
                            ⏳ {pendingCount} registro{pendingCount > 1 ? 's' : ''} aguardando sincronização
                        </div>
                    )}
                </div>

                {/* Employee Info */}
                {employee && (
                    <div style={{
                        background: '#f3f4f6',
                        padding: '20px',
                        borderRadius: '12px',
                        marginBottom: '30px'
                    }}>
                        <div style={{
                            fontSize: '20px',
                            fontWeight: 'bold',
                            color: '#1f2937',
                            marginBottom: '5px'
                        }}>
                            👤 {employee.name}
                        </div>
                        {employee.code && (
                            <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                Código: {employee.code}
                            </div>
                        )}
                    </div>
                )}

                {/* Status Messages */}
                {state === 'loading' && (
                    <div style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '20px',
                        borderRadius: '12px',
                        textAlign: 'center',
                        fontSize: '18px',
                        fontWeight: '600'
                    }}>
                        <div style={{ marginBottom: '10px' }}>⏳</div>
                        Processando...
                    </div>
                )}

                {state === 'success' && (
                    <div style={{
                        background: '#d1fae5',
                        color: '#065f46',
                        padding: '20px',
                        borderRadius: '12px',
                        textAlign: 'center',
                        fontSize: '18px',
                        fontWeight: '600',
                        border: '2px solid #10b981'
                    }}>
                        {message}
                    </div>
                )}

                {state === 'offline' && (
                    <div style={{
                        background: '#fef3c7',
                        color: '#92400e',
                        padding: '20px',
                        borderRadius: '12px',
                        textAlign: 'center',
                        fontSize: '16px',
                        fontWeight: '600',
                        border: '2px solid #f59e0b'
                    }}>
                        <div style={{ marginBottom: '10px', fontSize: '24px' }}>💾</div>
                        {message}
                        <div style={{
                            marginTop: '15px',
                            fontSize: '13px',
                            fontWeight: 'normal',
                            color: '#78350f'
                        }}>
                            Seu registro está seguro e será enviado automaticamente quando houver conexão.
                        </div>
                    </div>
                )}

                {(state === 'error' || state === 'invalid') && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#991b1b',
                        padding: '20px',
                        borderRadius: '12px',
                        textAlign: 'center',
                        fontSize: '18px',
                        fontWeight: '600',
                        border: '2px solid #ef4444'
                    }}>
                        ❌ {message}
                    </div>
                )}
            </div>
        </div>
    );
}
