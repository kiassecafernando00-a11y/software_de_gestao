'use client';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    ScriptableContext
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler
);

interface DashboardChartContentProps {
    monthlyRevenue: number[];
    monthlyExpenses: number[];
}

export default function DashboardChartContent({ monthlyRevenue, monthlyExpenses }: DashboardChartContentProps) {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    // Safe data checks
    const revenueData = monthlyRevenue && monthlyRevenue.length === 12 ? monthlyRevenue : new Array(12).fill(0);
    const expenseData = monthlyExpenses && monthlyExpenses.length === 12 ? monthlyExpenses : new Array(12).fill(0);

    const chartData = {
        labels: months,
        datasets: [
            {
                fill: true,
                label: 'Receita',
                data: revenueData,
                borderColor: '#4299E1', // Blue
                backgroundColor: (context: ScriptableContext<'line'>) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                    gradient.addColorStop(0, 'rgba(66, 153, 225, 0.3)');
                    gradient.addColorStop(1, 'rgba(66, 153, 225, 0)');
                    return gradient;
                },
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#4299E1',
            },
            {
                fill: true,
                label: 'Despesa',
                data: expenseData,
                borderColor: '#F687B3', // Pink
                backgroundColor: (context: ScriptableContext<'line'>) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                    gradient.addColorStop(0, 'rgba(246, 135, 179, 0.3)');
                    gradient.addColorStop(1, 'rgba(246, 135, 179, 0)');
                    return gradient;
                },
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#F687B3',
            }
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true, // Show legend now
                labels: {
                    color: '#cbd5e1',
                    font: { size: 11 },
                    usePointStyle: true,
                    boxWidth: 8
                },
                align: 'end' as const
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#e2e8f0',
                bodyColor: '#e2e8f0',
                padding: 12,
                cornerRadius: 8,
                titleFont: { weight: 'bold' as const },
                displayColors: true,
                callbacks: {
                    label: function (context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(context.parsed.y);
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#64748b',
                    font: { size: 11 }
                }
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                    borderDash: [5, 5],
                    drawBorder: false,
                },
                ticks: {
                    display: false
                },
                min: 0,
            },
        },
        interaction: {
            intersect: false,
            mode: 'index' as const,
        },
    };

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <Line options={options} data={chartData} />
        </div>
    );
}
