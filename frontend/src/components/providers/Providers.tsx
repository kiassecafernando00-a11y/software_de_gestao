'use client';

import { SessionProvider } from 'next-auth/react';
import { SettingsProvider } from '@/contexts/SettingsContext';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
            <SettingsProvider>
                {children}
            </SettingsProvider>
        </SessionProvider>
    );
}
