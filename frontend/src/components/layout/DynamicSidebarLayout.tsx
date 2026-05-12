'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { BackButton } from "@/components/layout/BackButton";
import styles from '@/app/(main)/layout.module.css';

interface DynamicSidebarLayoutProps {
    children: React.ReactNode;
}

export function DynamicSidebarLayout({ children }: DynamicSidebarLayoutProps) {
    return (
        <>
            <Sidebar />
            <main className={styles.mainContent}>
                <Header />
                <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
                        <BackButton />
                    </div>
                    {children}
                </div>
            </main>
        </>
    );
}
