'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Wrapper para carregar o gráfico APENAS no cliente
const DashboardChartContent = dynamic(() => import('./DashboardChartContent'), {
    ssr: false,
    loading: () => <div className="h-[220px] w-full animate-pulse bg-slate-800/30 rounded-lg flex items-center justify-center text-slate-600 text-sm">Carregando gráfico...</div>
});

interface DashboardChartsProps {
    monthlyRevenue: number[];
    monthlyExpenses?: number[];
}

export function DashboardCharts({ monthlyRevenue, monthlyExpenses }: DashboardChartsProps) {
    return (
        <Suspense fallback={null}>
            <DashboardChartContent monthlyRevenue={monthlyRevenue} monthlyExpenses={monthlyExpenses || []} />
        </Suspense>
    );
}
