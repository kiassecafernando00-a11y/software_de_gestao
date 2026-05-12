import { Shell } from "@/components/layout/Shell";

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Shell>
            {children}
        </Shell>
    );
}
