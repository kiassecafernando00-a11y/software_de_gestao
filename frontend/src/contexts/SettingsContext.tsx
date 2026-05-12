'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { SystemConfig } from '@prisma/client';

interface SettingsContextType {
    settings: SystemConfig | null;
    loading: boolean;
    refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [settings, setSettings] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchSettings = async () => {
        try {
            // Em desenvolvimento as rotas são relloadadas a cada render, evitamos timestamps aqui nas dependencias directas
            const res = await fetch('/api/settings');
            if (res.ok) {
                const data = await res.json();
                if (!data.error) {
                    setSettings(prev => {
                        // Deep compare prev vs new data based on ID+Dates to stop infinite React rerenders loop
                        if (prev && prev.id === data.id && prev.updatedAt === data.updatedAt) return prev;
                        return data;
                    });
                }
            } else {
                console.warn('Skipping settings fetch due to non-200 code:', res.status);
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Initial fetch
        fetchSettings();
    }, []);

    return (
        <SettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
