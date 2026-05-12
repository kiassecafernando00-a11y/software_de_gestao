import { IdleScreensaver } from "@/components/features/IdleScreensaver";

export default function SetupLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <IdleScreensaver />
            {children}
        </>
    );
}
