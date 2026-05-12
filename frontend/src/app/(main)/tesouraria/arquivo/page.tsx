'use client';

import { useState, useEffect } from 'react';
import {
    FileText,
    Users,
    Calendar,
    TrendingUp,
    TrendingDown,
    Wallet,
    CreditCard,
    Banknote,
    BarChart3,
    PieChart as PieChartIcon,
    ChevronDown,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import styles from './arquivo.module.css';

interface User {
    id: string;
    name: string;
}

export default function UserArchivePage() {
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<string>('all');
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    const [stats, setStats] = useState({
        totalSales: 0,
        totalExpenses: 0,
        netBalance: 0,
        totalElectronic: 0,
        totalCash: 0,
        records: [] as any[]
    });

    // Fetch Users for Filter
    useEffect(() => {
        fetch('/api/admin/users')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setUsers(data);
            })
            .catch(err => console.error('Error fetching users:', err));
    }, []);

    // Fetch Stats based on filters
    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams({
            startDate,
            endDate,
            userId: selectedUser
        });

        // Simulando a chamada de API de arquivo (que precisaria ser expandida no backend para suportar esses filtros)
        // Por agora, para garantir o funcionamento do frontend com a estrutura real disponível
        fetch(`/api/cash-session/history?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                // Aqui mapeamos os dados das sessões históricas para a estrutura da página
                const history = Array.isArray(data) ? data : [];

                let sales = 0;
                let expenses = 0;
                let cash = 0;
                let electronic = 0;

                const dailyMap = new Map();

                history.forEach(session => {
                    sales += session.totalIncome || 0;
                    expenses += session.totalExpense || 0;
                    cash += session.totalIncomeCash || 0;
                    electronic += (session.totalIncomeMulticaixa || 0) + (session.totalIncomeTransfer || 0);

                    const dateStr = new Date(session.startTime).toLocaleDateString('pt-AO');
                    const existing = dailyMap.get(dateStr) || { date: dateStr, venda: 0, despesa: 0, saldo: 0 };
                    existing.venda += session.totalIncome || 0;
                    existing.despesa += session.totalExpense || 0;
                    existing.saldo = existing.venda - existing.despesa;
                    dailyMap.set(dateStr, existing);
                });

                setStats({
                    totalSales: sales,
                    totalExpenses: expenses,
                    netBalance: sales - expenses,
                    totalCash: cash,
                    totalElectronic: electronic,
                    records: Array.from(dailyMap.values())
                });
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching archive stats:', err);
                toast.error('Erro ao carregar dados do arquivo');
                setLoading(false);
            });
    }, [selectedUser, startDate, endDate]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 0 }).format(val);
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.titleIcon}>
                    <FileText size={24} color="white" />
                </div>
                <h1 className={styles.title}>Arquivo do Usuário</h1>
                <p className={styles.subtitle}>Análise detalhada de performance financeira e histórico de transações</p>
            </header>

            <div className={styles.filters}>
                <div className={styles.filterGroup}>
                    <Users size={18} />
                    <select
                        value={selectedUser}
                        onChange={(e) => setSelectedUser(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none', cursor: 'pointer' }}
                    >
                        <option value="all" style={{ background: '#0f172a' }}>Todos os Usuários</option>
                        {users.map(u => (
                            <option key={u.id} value={u.id} style={{ background: '#0f172a' }}>{u.name}</option>
                        ))}
                    </select>
                </div>
                <div className={styles.filterGroup}>
                    <Calendar size={18} />
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none' }}
                    />
                    <span style={{ margin: '0 0.5rem', opacity: 0.5 }}>até</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'inherit', outline: 'none' }}
                    />
                </div>
            </div>

            <main className={styles.mainContent}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
                        <Loader2 className="animate-spin" size={48} color="#3b82f6" />
                    </div>
                ) : (
                    <>
                        <div className={styles.statsGrid}>
                            <div className={`${styles.card} ${styles.cardVendas}`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardIndicator} />
                                    <span className={styles.cardLabel}>Total de Vendas</span>
                                </div>
                                <div className={styles.cardValue}>{formatCurrency(stats.totalSales)} Kz</div>
                                <div className={styles.cardSubtext}>Receita bruta do período</div>
                                <TrendingUp className={styles.cardIcon} size={48} />
                            </div>

                            <div className={`${styles.card} ${styles.cardDespesas}`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardIndicator} />
                                    <span className={styles.cardLabel}>Total de Despesas</span>
                                </div>
                                <div className={styles.cardValue}>{formatCurrency(stats.totalExpenses)} Kz</div>
                                <div className={styles.cardSubtext}>Custos e saídas do período</div>
                                <TrendingDown className={styles.cardIcon} size={48} />
                            </div>

                            <div className={`${styles.card} ${styles.cardSaldo}`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardIndicator} />
                                    <span className={styles.cardLabel}>Saldo Líquido</span>
                                </div>
                                <div className={styles.cardValue}>{formatCurrency(stats.netBalance)} Kz</div>
                                <div className={styles.cardSubtext}>Retorno financeiro real</div>
                                <Wallet className={styles.cardIcon} size={48} />
                            </div>
                        </div>

                        <div className={styles.statsGridLower}>
                            <div className={`${styles.card} ${styles.cardTpa}`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardIndicator} />
                                    <span className={styles.cardLabel}>Total TPA/Transfer</span>
                                </div>
                                <div className={styles.cardValue}>{formatCurrency(stats.totalElectronic)} Kz</div>
                                <div className={styles.cardSubtext}>Pagamentos eletrónicos</div>
                                <CreditCard className={styles.cardIcon} size={48} />
                            </div>

                            <div className={`${styles.card} ${styles.cardDinheiro}`}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardIndicator} />
                                    <span className={styles.cardLabel}>Total Dinheiro</span>
                                </div>
                                <div className={styles.cardValue}>{formatCurrency(stats.totalCash)} Kz</div>
                                <div className={styles.cardSubtext}>Pagamentos em dinheiro</div>
                                <Banknote className={styles.cardIcon} size={48} />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                            <div className={styles.section}>
                                <div className={styles.sectionHeader}>
                                    <div className={styles.sectionTitle}>
                                        <BarChart3 size={18} /> Fluxo Diário
                                    </div>
                                </div>
                                <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 1rem' }}>
                                    {stats.records.slice(-15).map((r, i) => {
                                        const max = Math.max(...stats.records.map(x => x.venda), 1);
                                        const height = (r.venda / max) * 100;
                                        return (
                                            <div key={i} style={{ width: '8px', height: `${Math.max(height, 5)}%`, borderRadius: '4px', background: '#10b981', opacity: 0.6, title: r.date }} />
                                        );
                                    })}
                                    {stats.records.length === 0 && (
                                        <div style={{ width: '100%', textAlign: 'center', color: '#475569' }}>Sem dados no período</div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.section}>
                                <div className={styles.sectionHeader}>
                                    <div className={styles.sectionTitle}>
                                        <PieChartIcon size={18} /> Distribuição
                                    </div>
                                </div>
                                <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <div style={{ width: '120px', height: '120px', borderRadius: '50%', border: '8px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                                        <div style={{
                                            position: 'absolute',
                                            inset: -8,
                                            borderRadius: '50%',
                                            border: '8px solid #3b82f6',
                                            borderBottomColor: stats.totalSales > 0 ? '#10b981' : 'transparent',
                                            borderRightColor: stats.totalExpenses > 0 ? '#ef4444' : 'transparent',
                                            transform: 'rotate(45deg)'
                                        }} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <div className={styles.sectionHeader}>
                                <div className={styles.sectionTitle}>
                                    <FileText size={18} /> Extrato Detalhado
                                </div>
                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{stats.records.length} registos encontrados</span>
                            </div>

                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Data</th>
                                            <th>Vendas</th>
                                            <th>Despesas</th>
                                            <th>Saldo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.records.length > 0 ? stats.records.map((row, idx) => (
                                            <tr key={idx}>
                                                <td className={styles.tdDate}>{row.date}</td>
                                                <td className={`${styles.tableValue} ${styles.tdVenda}`}>{formatCurrency(row.venda)} Kz</td>
                                                <td className={`${styles.tableValue} ${styles.tdDespesa}`}>{formatCurrency(row.despesa)} Kz</td>
                                                <td className={`${styles.tableValue} ${styles.tdSaldo}`}>{formatCurrency(row.saldo)} Kz</td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Nenhum dado encontrado para os filtros selecionados.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
