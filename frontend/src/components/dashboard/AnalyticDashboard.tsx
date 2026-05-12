'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Importar dinamicamente o componente real com ssr: false
const DashboardChartsInner = dynamic(
    () => import('./DashboardChartsInner'),
    { ssr: false }
);

interface AnalyticDashboardProps {
    stats: {
        clients: number;
        products: number;
        income: number;
        expense: number;
        monthlyRevenue: number[];
        expensesByCategory: { category: string; amount: number }[];
        dailyExpenses: { date: string; amount: number }[];
        weeklyExpenses: { date: string; amount: number }[];
    };
}

export function AnalyticDashboard(props: AnalyticDashboardProps) {
    return (
        <Suspense fallback={<div className="h-[400px] w-full animate-pulse bg-slate-800/50 rounded-xl" />}>
            <DashboardChartsInner {...props} />
        </Suspense>
    );
}
