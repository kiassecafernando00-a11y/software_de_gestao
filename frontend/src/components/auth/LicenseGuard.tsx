
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export function LicenseGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        // Skip check on activation page or public assets
        if (pathname === '/activation' || pathname.startsWith('/api/') || pathname === '/login') {
            setChecking(false);
            return;
        }

        const checkLicense = async () => {
            try {
                const res = await fetch('/api/system/status');
                const data = await res.json();

                if (!data.activated) {
                    router.push('/activation');
                }
            } catch (err) {
                console.error("License check failed", err);
            } finally {
                setChecking(false);
            }
        };

        checkLicense();
    }, [pathname, router]);

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
                Verificando Licença...
            </div>
        );
    }

    return <>{children}</>;
}
