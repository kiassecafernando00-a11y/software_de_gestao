'use client';

import { useEffect } from 'react';

export function AutoPrint() {
    useEffect(() => {
        // Use a small timeout to ensure the DOM is fully painted before printing
        const timer = setTimeout(() => {
            window.print();
        }, 800);

        return () => clearTimeout(timer);
    }, []);

    return null;
}
