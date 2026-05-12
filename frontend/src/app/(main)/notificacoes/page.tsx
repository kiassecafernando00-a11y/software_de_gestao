'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Bell, Info, AlertTriangle, CheckCircle, XCircle, Trash2 } from 'lucide-react';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
    read: boolean;
    createdAt: string;
    link?: string;
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            // First trigger a check for new alerts
            await fetch('/api/notifications/check', { method: 'POST' });

            // Then fetch the list
            const res = await fetch('/api/notifications');
            const data = await res.json();
            if (Array.isArray(data)) {
                setNotifications(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id?: string) => {
        try {
            await fetch('/api/notifications', {
                method: 'PATCH',
                body: JSON.stringify({ id }), // If ID is null, API marks all
                headers: { 'Content-Type': 'application/json' }
            });
            fetchNotifications(); // Refresh
        } catch (err) {
            console.error(err);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'WARNING': return <AlertTriangle className="text-amber-500" />;
            case 'ERROR': return <XCircle className="text-red-500" />;
            case 'SUCCESS': return <CheckCircle className="text-green-500" />;
            default: return <Info className="text-blue-500" />;
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-xl text-white">
                        <Bell size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Notificações</h1>
                        <p className="text-gray-500">Alertas e avisos do sistema</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button onClick={() => markAsRead()} className="bg-gray-100 hover:bg-gray-200 text-gray-700 border-none">
                        Marcar todas como lidas
                    </Button>
                    <Button onClick={fetchNotifications} className="bg-blue-600 hover:bg-blue-500 text-white">
                        Atualizar
                    </Button>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {loading ? (
                    <Card className="p-8 text-center text-gray-500">Carregando notificações...</Card>
                ) : notifications.length === 0 ? (
                    <Card className="p-12 flex flex-col items-center justify-center text-gray-400 gap-4">
                        <Bell size={48} className="opacity-20" />
                        <p className="text-lg font-medium">Você não tem novas notificações.</p>
                    </Card>
                ) : (
                    notifications.map((notif) => (
                        <Card
                            key={notif.id}
                            className={`p-6 flex items-start gap-4 transition-all hover:shadow-md ${notif.read ? 'opacity-70 bg-gray-50' : 'bg-white border-l-4 border-l-blue-500'}`}
                        >
                            <div className="mt-1 flex-shrink-0">
                                {getIcon(notif.type)}
                            </div>
                            <div className="flex-grow">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-gray-800 text-lg mb-1">{notif.title}</h3>
                                    <span className="text-xs text-gray-400">{new Date(notif.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-gray-600 leading-relaxed">{notif.message}</p>
                                {notif.link && (
                                    <a href={notif.link} className="inline-block mt-3 text-blue-600 font-bold text-sm hover:underline">
                                        Ver Detalhes &rarr;
                                    </a>
                                )}
                            </div>
                            {!notif.read && (
                                <button
                                    onClick={() => markAsRead(notif.id)}
                                    className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                                    title="Marcar como lida"
                                >
                                    <CheckCircle size={18} />
                                </button>
                            )}
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
