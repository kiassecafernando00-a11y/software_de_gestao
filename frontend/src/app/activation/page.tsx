
'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Lock, Key, CheckCircle, Copy } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ActivationPage() {
    const [machineId, setMachineId] = useState('Loading...');
    const [licenseKey, setLicenseKey] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [message, setMessage] = useState('');
    const router = useRouter();

    useEffect(() => {
        // Fetch Machine ID from API
        fetch('/api/system/info')
            .then(res => res.json())
            .then(data => setMachineId(data.machineId || 'UNKNOWN'))
            .catch(() => setMachineId('ERROR-FETCHING-ID'));
    }, []);

    const handleActivate = async () => {
        setStatus('LOADING');
        try {
            const res = await fetch('/api/activate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key: licenseKey })
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setStatus('SUCCESS');
                setTimeout(() => {
                    router.push('/');
                    router.refresh();
                }, 2000);
            } else {
                setStatus('ERROR');
                setMessage(data.error || 'Chave inválida');
            }
        } catch (error) {
            setStatus('ERROR');
            setMessage('Erro de conexão');
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(machineId);
        alert('ID copiado!');
    };

    if (status === 'SUCCESS') {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
                <Card className="max-w-md w-full p-8 text-center animate-in zoom-in duration-300">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} className="text-green-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">Sistema Ativado!</h1>
                    <p className="text-slate-500">Obrigado por registrar sua cópia.</p>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <Card className="max-w-lg w-full p-8 shadow-2xl border-t-4 border-blue-500">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock size={32} className="text-blue-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Ativação do Sistema</h1>
                    <p className="text-slate-500 mt-2">
                        Este software é protegido. Por favor, insira sua chave de licença para continuar.
                    </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                        Seu Machine ID
                    </label>
                    <div className="flex items-center gap-2">
                        <code className="flex-1 text-lg font-mono font-bold text-slate-800 bg-white p-2 rounded border border-slate-300 text-center select-all">
                            {machineId}
                        </code>
                        <Button variant="outline" size="sm" onClick={copyToClipboard} title="Copiar ID">
                            <Copy size={18} />
                        </Button>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 text-center">
                        Envie este código ao administrador para receber sua chave.
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Chave de Licença
                        </label>
                        <input
                            type="text"
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-center uppercase placeholder:text-slate-300"
                            placeholder="KEY-XXXXXXXX"
                            value={licenseKey}
                            onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                        />
                    </div>

                    {status === 'ERROR' && (
                        <div className="text-red-500 text-sm text-center font-medium bg-red-50 p-2 rounded">
                            {message}
                        </div>
                    )}

                    <Button
                        className="w-full h-12 text-lg font-bold bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleActivate}
                        disabled={status === 'LOADING' || licenseKey.length < 8}
                    >
                        {status === 'LOADING' ? 'Verificando...' : 'Ativar Sistema'}
                    </Button>
                </div>

                <div className="mt-8 text-center text-xs text-slate-400">
                    &copy; 2025 MUNDO CRIAT. Todos os direitos reservados.
                </div>
            </Card>
        </div>
    );
}
