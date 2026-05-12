'use client';

import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
    Calendar,
    Filter,
    TrendingUp,
    TrendingDown,
    Wallet,
    ArrowUpRight,
    ArrowDownRight,
    User,
    FileText,
    BarChart3,
    PieChart,
    CreditCard,
    Banknote
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

interface UserData {
    id: string;
    name: string;
}

interface DailyReport {
    date: string;
    dateDisplay: string;
    sales: number;
    expenses: number;
    balance: number;
    transactionCount: number;
}

interface ReportSummary {
    totalSales: number;
    totalExpenses: number;
    totalTPA: number;
    totalCash: number;
    netBalance: number;
}

export default function UserHistoryPage() {
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === 'ADMIN' || session?.user?.role === 'MANAGER';

    const [users, setUsers] = useState<UserData[]>([]);
    const [selectedUser, setSelectedUser] = useState<string>('all');

    const [startDate, setStartDate] = useState<string>(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState<string>(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

    const [reportData, setReportData] = useState<DailyReport[]>([]);
    const [summary, setSummary] = useState<ReportSummary>({ totalSales: 0, totalExpenses: 0, totalTPA: 0, totalCash: 0, netBalance: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchUsers() {
            try {
                const res = await fetch('/api/user/list');
                if (res.ok) {
                    const data = await res.json();
                    setUsers(data);
                }
            } catch (e) {
                console.error('Error fetching users', e);
            }
        }
        if (isAdmin) fetchUsers();
    }, [isAdmin]);

    async function fetchReport() {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                startDate,
                endDate,
                ...(selectedUser !== 'all' ? { userId: selectedUser } : {}),
                ...(!isAdmin && session?.user?.id ? { userId: session.user.id } : {})
            });

            const res = await fetch(`/api/reports/user-daily-history?${params}`);
            if (!res.ok) throw new Error('Failed to fetch report');

            const data = await res.json();
            setReportData(data.data);
            setSummary(data.summary);
            toast.success('Relatório atualizado');
        } catch (error) {
            console.error(error);
            toast.error('Erro ao carregar relatório');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (session) fetchReport();
    }, [session, selectedUser, startDate, endDate]);

    // Chart Data Config
    const lineChartData = {
        labels: reportData.map(d => format(new Date(d.date), 'dd/MM')),
        datasets: [
            {
                label: 'Entradas',
                data: reportData.map(d => d.sales),
                borderColor: '#10b981', // Emerald-500
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#020617',
                pointBorderColor: '#10b981',
                pointBorderWidth: 2,
                borderWidth: 2
            },
            {
                label: 'Saídas',
                data: reportData.map(d => d.expenses),
                borderColor: '#ef4444', // Red-500
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#020617',
                pointBorderColor: '#ef4444',
                pointBorderWidth: 2,
                borderWidth: 2
            }
        ]
    };

    const pieChartData = {
        labels: ['Vendas', 'Despesas', 'Saldo'],
        datasets: [{
            data: [summary.totalSales, summary.totalExpenses, Math.max(0, summary.netBalance)],
            backgroundColor: ['#10b981', '#ef4444', '#3b82f6'], // Emerald, Red, Blue
            borderColor: '#0f172a',
            borderWidth: 4,
            hoverOffset: 4
        }]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                labels: { color: '#94a3b8', font: { family: 'inherit', weight: 'bold' as const } },
                position: 'top' as const,
                align: 'end' as const
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                borderColor: '#334155',
                borderWidth: 1,
                padding: 12,
                displayColors: true,
                cornerRadius: 8,
                titleFont: { size: 14, weight: 'bold' as const },
                bodyFont: { size: 13 }
            }
        },
        scales: {
            x: {
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(51, 65, 85, 0.1)' }
            },
            y: {
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(51, 65, 85, 0.1)' }
            }
        },
        maintainAspectRatio: false
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#020617', // Slate 950
            backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 50%)',
            color: 'white',
            fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            padding: '2rem'
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                {/* HEADER */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    marginBottom: '3rem',
                    textAlign: 'center'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '4rem',
                        height: '4rem',
                        borderRadius: '1rem',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
                        marginBottom: '1rem'
                    }}>
                        <FileText size={32} color="white" />
                    </div>
                    <h1 style={{
                        fontSize: '2.5rem',
                        fontWeight: '800',
                        background: 'linear-gradient(to right, #fff, #94a3b8)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '0.5rem'
                    }}>
                        Arquivo do Usuário
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
                        Análise detalhada de performance financeira e histórico de transações
                    </p>
                </div>

                {/* FILTERS CARD */}
                <div style={{
                    backgroundColor: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    marginBottom: '3rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'center' }}>

                        {isAdmin && (
                            <div style={{ position: 'relative' }}>
                                <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                <select
                                    value={selectedUser}
                                    onChange={(e) => setSelectedUser(e.target.value)}
                                    style={{
                                        backgroundColor: '#0f172a',
                                        border: '1px solid #334155',
                                        color: 'white',
                                        padding: '0.75rem 1rem 0.75rem 2.75rem',
                                        borderRadius: '0.5rem',
                                        outline: 'none',
                                        minWidth: '220px',
                                        appearance: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <option value="all">Todos os Usuários</option>
                                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                                <div style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '0.5rem', padding: '0.25rem' }}>
                            <div style={{ position: 'relative' }}>
                                <Calendar size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    style={{ background: 'transparent', border: 'none', color: 'white', padding: '0.5rem 0.5rem 0.5rem 2.25rem', outline: 'none', fontFamily: 'inherit' }}
                                />
                            </div>
                            <span style={{ color: '#64748b' }}>até</span>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    style={{ background: 'transparent', border: 'none', color: 'white', padding: '0.5rem', outline: 'none', fontFamily: 'inherit' }}
                                />
                            </div>
                        </div>

                        {/* Automatic filtering is now enabled, removed the button */}
                    </div>
                </div>

                {/* KPI CARDS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>

                    {/* Sales Card */}
                    <div style={{
                        position: 'relative',
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '1.5rem', opacity: 0.1 }}>
                            <TrendingUp size={48} color="#10b981" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <span style={{ color: '#10b981', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                                Total de Vendas
                            </span>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.totalSales)}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Receita bruta do período</span>
                        </div>
                    </div>

                    {/* Expenses Card */}
                    <div style={{
                        position: 'relative',
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '1.5rem', opacity: 0.1 }}>
                            <TrendingDown size={48} color="#ef4444" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <span style={{ color: '#ef4444', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444', boxShadow: '0 0 10px #ef4444' }} />
                                Total de Despesas
                            </span>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.totalExpenses)}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Custos e saídas do período</span>
                        </div>
                    </div>

                    {/* Balance Card */}
                    <div style={{
                        position: 'relative',
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '1.5rem', opacity: 0.1 }}>
                            <Wallet size={48} color="#3b82f6" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <span style={{ color: '#3b82f6', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6', boxShadow: '0 0 10px #3b82f6' }} />
                                Saldo Líquido
                            </span>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.netBalance)}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Retorno financeiro real</span>
                        </div>
                    </div>

                    {/* TPA/Transfer Card */}
                    <div style={{
                        position: 'relative',
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(168, 85, 247, 0.2)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '1.5rem', opacity: 0.1 }}>
                            <CreditCard size={48} color="#a855f7" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <span style={{ color: '#a855f7', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a855f7', boxShadow: '0 0 10px #a855f7' }} />
                                Total TPA/Transfer
                            </span>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.totalTPA)}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Pagamentos eletrônicos</span>
                        </div>
                    </div>

                    {/* Cash Payment Card */}
                    <div style={{
                        position: 'relative',
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(34, 197, 94, 0.2)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '1.5rem', opacity: 0.1 }}>
                            <Banknote size={48} color="#22c55e" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <span style={{ color: '#22c55e', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e', boxShadow: '0 0 10px #22c55e' }} />
                                Total Dinheiro
                            </span>
                            <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(summary.totalCash)}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Pagamentos em dinheiro</span>
                        </div>
                    </div>

                </div>

                {/* CHARTS SECTION */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '3rem' }}>

                    {/* Line Chart */}
                    <div style={{
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        minHeight: '400px',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
                                <BarChart3 size={20} color="#94a3b8" />
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Fluxo Diário</h3>
                        </div>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <Line data={lineChartData} options={chartOptions} />
                        </div>
                    </div>

                    {/* Pie Chart */}
                    <div style={{
                        backgroundColor: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        borderRadius: '1rem',
                        padding: '1.5rem',
                        minHeight: '400px',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
                                <PieChart size={20} color="#94a3b8" />
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Distribuição</h3>
                        </div>
                        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Doughnut
                                data={pieChartData}
                                options={{
                                    plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'inherit' } }, position: 'bottom' } },
                                    cutout: '60%',
                                    maintainAspectRatio: false
                                }}
                            />
                        </div>
                    </div>

                </div>

                {/* TABLE SECTION */}
                <div style={{
                    backgroundColor: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '1rem',
                    overflow: 'hidden'
                }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
                                <FileText size={20} color="#94a3b8" />
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>Extrato Detalhado</h3>
                        </div>
                        <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{reportData.length} registros encontrados</span>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'rgba(2, 6, 23, 0.5)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Data</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vendas</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Despesas</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saldo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                                            Nenhum dado encontrado para o período selecionado.
                                        </td>
                                    </tr>
                                ) : (
                                    reportData.map((row) => (
                                        <tr key={row.date} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)', transition: 'background-color 0.2s' }} className="hover:bg-slate-800/30">
                                            <td style={{ padding: '1rem 1.5rem', color: 'white', verticalAlign: 'middle' }}>
                                                {format(new Date(row.date), 'dd/MM/yyyy')}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#10b981', fontFamily: 'monospace', fontSize: '1rem', verticalAlign: 'middle' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                    {row.sales > 0 && <ArrowUpRight size={14} />}
                                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(row.sales)}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', textAlign: 'right', color: '#ef4444', fontFamily: 'monospace', fontSize: '1rem', verticalAlign: 'middle' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                    {row.expenses > 0 && <ArrowDownRight size={14} />}
                                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(row.expenses)}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', textAlign: 'right', color: row.balance >= 0 ? '#3b82f6' : '#f59e0b', fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 'bold', verticalAlign: 'middle' }}>
                                                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(row.balance)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}
