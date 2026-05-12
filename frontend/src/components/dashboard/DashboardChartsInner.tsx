'use client';

import React, { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    ChartOptions
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import styles from './AnalyticDashboard.module.css';

// Register ChartJS
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

// Theme Colors (High Contrast)
const THEME = {
    dark: '#1b1e2b',
    card: '#23273a',
    accent: '#ff9f5e', // Brighter Orange
    text: '#ffffff',
    textSecondary: '#cbd5e1', // Slate-300 (High visibility)
    grid: 'rgba(255,255,255,0.08)' // Slightly sharper grid
};

// Base Options
const commonOptions: ChartOptions<any> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#fff',
            bodyColor: '#cbd5e1',
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.1)'
        }
    },
    layout: { padding: 0 },
    scales: {
        x: {
            ticks: { color: THEME.textSecondary, font: { size: 11, weight: '500' } },
            grid: { display: false }
        },
        y: {
            ticks: { color: THEME.textSecondary, font: { size: 11, weight: '500' } },
            grid: { color: THEME.grid, borderDash: [5, 5] },
            border: { display: false }
        }
    },
    elements: {
        point: { radius: 0, hoverRadius: 6, hoverBorderWidth: 2 }
    }
};

interface AnalyticDashboardProps {
    stats: {
        clients: number;
        products: number;
        income: number;
        expense: number;
        monthlyRevenue: number[]; // 12 months
        expensesByCategory: { category: string; amount: number }[];
        dailyExpenses: { date: string; amount: number }[]; // 30 days
        weeklyExpenses: { date: string; amount: number }[]; // 7 days
    };
}

export default function DashboardChartsInner({ stats }: AnalyticDashboardProps) {
    const [activeTab, setActiveTab] = useState('overview');
    const t = useTranslations('dashboard');
    const locale = useLocale();

    // Data Preparation
    // Use Intl to generate month names dynamically based on locale
    const getMonthName = (monthIndex: number) => {
        const date = new Date(2024, monthIndex, 1);
        return new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);
    };
    const months = Array.from({ length: 12 }, (_, i) => getMonthName(i));

    const revenueData = stats.monthlyRevenue?.length ? stats.monthlyRevenue : new Array(12).fill(0);

    // -- Card 1: Sales Analysis (Line Chart) --
    const salesChartData = {
        labels: months,
        datasets: [{
            label: t('charts.sales'),
            data: revenueData,
            borderColor: THEME.accent,
            backgroundColor: (context: any) => {
                const ctx = context.chart.ctx;
                const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                gradient.addColorStop(0, 'rgba(255, 140, 66, 0.4)');
                gradient.addColorStop(1, 'rgba(255, 140, 66, 0)');
                return gradient;
            },
            fill: true,
            tension: 0.4,
            borderWidth: 2
        }]
    };

    // -- Card 2: Purchases (Sparkline) -- 
    const sortedDaily = [...(stats.dailyExpenses || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const purchasesChartData = {
        labels: sortedDaily.map(d => d.date.split('-')[2]), // Day only
        datasets: [{
            data: sortedDaily.map(d => d.amount),
            borderColor: THEME.accent,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4
        }]
    };

    // -- Card 3: Sales Progress (Gauge) --
    const salesTarget = Math.max(stats.expense * 1.5, stats.income * 1.2, 100000);

    const progressChartData = {
        labels: [t('tabs.progress'), t('cards.goalProgress.remaining')],
        datasets: [{
            data: [stats.income, Math.max(salesTarget - stats.income, 0)],
            backgroundColor: [THEME.accent, '#f0f0f0'],
            borderWidth: 0,
            cutout: '80%',
            circumference: 180,
            rotation: 270,
        }]
    };

    // -- Card 4: Combo Chart (Weekly Expenses) --
    const sortedWeekly = [...(stats.weeklyExpenses || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const comboChartData = {
        labels: sortedWeekly.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString(locale, { weekday: 'short' });
        }),
        datasets: [{
            type: 'bar' as const,
            label: t('charts.expenses'),
            data: sortedWeekly.map(d => d.amount),
            backgroundColor: THEME.accent,
            borderRadius: 4,
            barPercentage: 0.6
        }]
    };

    // -- Card 5: Horizontal Bar (Categories) --
    const topCategories = [...(stats.expensesByCategory || [])]
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    const categoryData = {
        labels: topCategories.map(c => c.category),
        datasets: [{
            label: t('charts.distribution'),
            data: topCategories.map(c => c.amount),
            backgroundColor: THEME.accent,
            borderRadius: 4,
            barPercentage: 0.5
        }]
    };
    const horizontalOptions: ChartOptions<any> = {
        ...commonOptions,
        indexAxis: 'y',
    };

    return (
        <div className={styles.dashboardContainer}>

            {/* Header */}
            <div className={styles.header}>
                <div className={styles.brand}>
                    <span style={{ color: THEME.accent, fontSize: '2rem' }}>☀</span> {t('title')}
                </div>
                <div className={styles.nav}>
                    <span
                        className={`${styles.navItem} ${activeTab === 'overview' ? styles.active : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        {t('tabs.overview')}
                    </span>
                    <span
                        className={`${styles.navItem} ${activeTab === 'progress' ? styles.active : ''}`}
                        onClick={() => setActiveTab('progress')}
                    >
                        {t('tabs.progress')}
                    </span>
                    <span
                        className={`${styles.navItem} ${activeTab === 'tracking' ? styles.active : ''}`}
                        onClick={() => setActiveTab('tracking')}
                    >
                        {t('tabs.tracking')}
                    </span>
                    <span
                        className={`${styles.navItem} ${activeTab === 'reports' ? styles.active : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        {t('tabs.reports')}
                    </span>
                </div>
            </div>

            {/* Render Content Based on Active Tab */}
            {activeTab === 'overview' && (
                <div className={styles.grid}>
                    {/* Card 1: Sales Analysis (Large Left) */}
                    <div className={`${styles.card} ${styles.cardLarge}`}>
                        <div>
                            <div className={styles.cardTitle}>{t('cards.salesAnalysis.title')}</div>
                            <div className={styles.cardSubtitle}>{t('cards.salesAnalysis.subtitle')}</div>
                        </div>

                        <div className={styles.chartContainer} style={{ height: '240px' }}>
                            <Line data={salesChartData} options={commonOptions} />
                        </div>

                        <div className={styles.statsRow}>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>
                                    {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(stats.income)}
                                </span>
                                <span className={styles.statLabel}>{t('cards.salesAnalysis.totalSales')}</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue} style={{ color: THEME.textSecondary }}>
                                    {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(stats.income * 0.8)}
                                </span>
                                <span className={styles.statLabel}>{t('cards.salesAnalysis.previousYear')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Purchases */}
                    <div className={styles.card}>
                        <div style={{ textAlign: 'center' }}>
                            <div className={styles.cardTitle} style={{ color: THEME.textSecondary }}>{t('cards.totalExpenses.title')}</div>
                            <div className={styles.bigStatValue}>
                                {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(stats.expense)}
                            </div>
                            <div className={styles.badge}>+14%</div>
                        </div>
                        <div className={styles.chartContainer} style={{ marginTop: '20px', height: '80px' }}>
                            <Line data={purchasesChartData} options={{ ...commonOptions, scales: { x: { display: false }, y: { display: false } } }} />
                        </div>
                    </div>

                    {/* Card 3: Progress */}
                    <div className={styles.card}>
                        <div className={styles.cardTitle}>{t('cards.goalProgress.title')}</div>
                        <div style={{ textAlign: 'center', marginTop: '10px' }}>
                            <div className={styles.bigStatValue}>
                                {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(stats.income)}
                            </div>
                            <div className={styles.cardSubtitle} style={{ marginBottom: '10px' }}>/ {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(salesTarget)}</div>
                        </div>
                        <div className={styles.chartContainer} style={{ height: '100px', display: 'flex', justifyContent: 'center' }}>
                            <div style={{ width: '150px' }}>
                                <Doughnut data={progressChartData} options={{ ...commonOptions, cutout: '70%', rotation: -90, circumference: 180 }} />
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Horizontal Bar (Tall Right) */}
                    <div className={`${styles.card} ${styles.cardTall}`}>
                        <div className={styles.cardTitle}>{t('cards.distribution.title')}</div>
                        <div className={styles.cardSubtitle}>{t('cards.distribution.subtitle')}</div>
                        <div className={styles.chartContainer} style={{ height: '300px' }}>
                            <Bar data={categoryData} options={horizontalOptions} />
                        </div>
                        <div className={styles.statsRow}>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>
                                    {new Intl.NumberFormat(locale, { style: 'currency', currency: 'AOA', notation: 'compact' }).format(stats.income)}
                                </span>
                                <span className={styles.statLabel}>{t('cards.distribution.total')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Combo Chart (Bottom Middle) */}
                    <div className={`${styles.card} ${styles.cardWide}`}>
                        <div className={styles.cardTitle}>{t('cards.weeklyExpenses.title')}</div>
                        <div className={styles.cardSubtitle}>{t('cards.weeklyExpenses.subtitle')}</div>
                        <div className={styles.chartContainer} style={{ height: '140px' }}>
                            <Bar data={comboChartData} options={commonOptions} />
                        </div>
                    </div>
                </div>
            )}

            {/* Outros tabs (mantidos simplificados para exmplo) */}
            {activeTab !== 'overview' && (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>
                    Funcionalidade sendo carregada...
                </div>
            )}

        </div>
    );
}
