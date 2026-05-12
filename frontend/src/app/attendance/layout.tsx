import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Registro de Ponto - Sistema de Gestão',
    description: 'Sistema de registro de ponto offline-first',
    manifest: '/manifest.json',
    themeColor: '#667eea',
    viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
    appleWebApp: {
        capable: true,
        statusBarStyle: 'black-translucent',
        title: 'Ponto Digital'
    }
};

export default function AttendanceLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
