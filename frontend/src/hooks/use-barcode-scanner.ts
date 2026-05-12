import { useEffect, useState } from 'react';

/**
 * Hook to listen for barcode scanner input (HID mode).
 * Scanners typically simulate keyboard input ending with 'Enter'.
 */
export function useBarcodeScanner({ onScan }: { onScan: (barcode: string) => void }) {
    const [buffer, setBuffer] = useState('');
    const [lastKeyTime, setLastKeyTime] = useState(0);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const currentTime = Date.now();
            const timeDiff = currentTime - lastKeyTime;

            // Scanners type very fast (< 50ms per char usually). 
            // If manual typing (> 100ms), we might want to reset, but simple buffering works well.
            // Reset buffer if too slow (likely manual typing)
            if (timeDiff > 100 && buffer.length > 0) {
                setBuffer('');
            }

            setLastKeyTime(currentTime);

            // Ignore if focus is on an input field (optional, depending on UX)
            // But sometimes we WANT to scan into a search box. 
            // For a POS, usually global scan adds to cart.
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
                return;
            }

            if (e.key === 'Enter') {
                if (buffer.length > 2) { // Minimum length check
                    onScan(buffer);
                    setBuffer('');
                }
            } else if (e.key.length === 1) { // Printable chars only
                setBuffer(prev => prev + e.key);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [buffer, lastKeyTime, onScan]);

    return {};
}
