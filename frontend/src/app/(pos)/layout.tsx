import { IdleScreensaver } from "@/components/features/IdleScreensaver";

export default function POSLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)', position: 'relative' }}>
            <IdleScreensaver />
            {/* Direct children render without Sidebar wrapper */}
            <main style={{ height: '100vh', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
                {children}
            </main>
        </div>
    );
}
