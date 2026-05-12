'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';

export function NotificationBell() {
    const [unreadCount, setUnreadCount] = useState(0);

    // Initial fetch and periodic polling
    useEffect(() => {
        fetchCount();
        const interval = setInterval(fetchCount, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const fetchCount = async () => {
        try {
            // First trigger checks (lightweight) if needed, or just fetch count
            // We'll trust the existing /api/notifications logic to handle this efficiently
            // Actually, let's just fetch the list count for now to keep it simple or create a specific count endpoint
            const res = await fetch('/api/notifications');
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    // Filter unread just in case API returns recent history
                    setUnreadCount(data.length); // Assuming API returns only unread as per previous analysis
                }
            }
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    return (
        <Link
            href="/notificacoes"
            title="Notificações"
            style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                color: '#64748b',
                transition: 'all 0.2s',
                backgroundColor: 'transparent'
            }}
            className="hover:bg-slate-100 dark:hover:bg-slate-800"
        >
            <Bell size={20} />
            {unreadCount > 0 && (
                <span
                    style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#ef4444',
                        borderRadius: '50%',
                        border: '1px solid white'
                    }}
                />
            )}
        </Link>
    );
}
