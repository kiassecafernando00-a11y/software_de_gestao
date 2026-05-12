'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Sector } from 'recharts';
import { Card } from '@/components/ui/Card';

// Premium Palette matching the dashboard
const COLORS = [
    '#3b82f6', // Blue
    '#ec4899', // Pink
    '#8b5cf6', // Violet
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#6366f1'  // Indigo
];

const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;

    return (
        <g>
            <text x={cx} y={cy} dy={-8} textAnchor="middle" fill="#fff" fontSize={18} fontWeight="bold">
                {payload.name.substring(0, 15)}
            </text>
            <text x={cx} y={cy} dy={16} textAnchor="middle" fill="#9ca3af" fontSize={13}>
                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumSignificantDigits: 3 }).format(value)}
            </text>
            <text x={cx} y={cy} dy={36} textAnchor="middle" fill={fill} fontSize={14} fontWeight="bold">
                {`(${(percent * 100).toFixed(1)}%)`}
            </text>
            <Sector
                cx={cx}
                cy={cy}
                innerRadius={innerRadius}
                outerRadius={outerRadius + 4}
                startAngle={startAngle}
                endAngle={endAngle}
                fill={fill}
                filter="url(#shadow)"
            />
            <Sector
                cx={cx}
                cy={cy}
                startAngle={startAngle}
                endAngle={endAngle}
                innerRadius={outerRadius + 8}
                outerRadius={outerRadius + 10}
                fill={fill}
            />
        </g>
    );
};

export function ExpensesPieChart({ data }: { data: { category: string; amount: number }[] }) {
    const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

    const onPieEnter = (_: any, index: number) => {
        setActiveIndex(index);
    };

    const onPieLeave = () => {
        setActiveIndex(undefined);
    };

    // Format data for Recharts
    const chartData = data.map(d => ({
        name: d.category,
        value: d.amount
    })).sort((a, b) => b.value - a.value).slice(0, 6);

    const total = chartData.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Card style={{ padding: '1.5rem', height: '100%', minHeight: '380px', display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: 'none', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Despesas</h3>
                <span style={{ fontSize: '0.8rem', color: '#9ca3af', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '6px' }}>
                    Top 6
                </span>
            </div>

            {chartData.length > 0 ? (
                <div style={{ flex: 1, minHeight: '250px', position: 'relative' }}>
                    {/* Center Info (Default state) */}
                    {activeIndex === undefined && (
                        <div style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                            <p style={{ color: '#9ca3af', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Total Gasto</p>
                            <p style={{ color: 'white', fontSize: '1.1rem', fontWeight: 'bold' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(total)}
                            </p>
                        </div>
                    )}

                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <defs>
                                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
                                    <feOffset in="blur" dx="0" dy="0" result="offsetBlur" />
                                    <feMerge>
                                        <feMergeNode in="offsetBlur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>
                            <Pie
                                // @ts-ignore
                                activeIndex={activeIndex}
                                activeShape={renderActiveShape}
                                data={chartData}
                                cx="50%"
                                cy="42%" // Moved up slightly to make room for legend
                                innerRadius={70}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey="value"
                                onMouseEnter={onPieEnter}
                                onMouseLeave={onPieLeave}
                                stroke="none"
                                cornerRadius={4}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Legend
                                layout="horizontal"
                                verticalAlign="bottom"
                                align="center"
                                iconType="circle"
                                wrapperStyle={{ fontSize: '12px', color: '#9ca3af', paddingTop: '0px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Sem dados de despesas
                </div>
            )}
        </Card>
    );
}
