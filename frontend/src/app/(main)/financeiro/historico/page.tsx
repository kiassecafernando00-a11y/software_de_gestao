'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Calendar, Search, Filter, Download, ArrowLeft, History, FileSpreadsheet, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { exportToExcel } from '@/lib/export';

interface Session {
    id: string;
    userId: string;
    userName?: string;
    user?: { name: string, email: string };
    startTime: string;
    endTime?: string;
    status: 'OPEN' | 'CLOSED';
    initialAmount: number;
    calculatedTotal: number;
    declaredTotal?: number;
    difference?: number;
    _count?: {
        transactions: number;
        invoices: number;
    };
}

interface User {
    id: string;
    name: string;
    email: string;
}

export default function SessionHistoryPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [xlsLoading, setXlsLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);

    // Filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedUserId, setSelectedUserId] = useState('ALL');

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        fetchSessions();
    }, [startDate, endDate, selectedUserId]);

    const fetchUsers = async () => {
        try {
            // Assuming we have a public or protected users endpoint. 
            // If not, we might need to create one or assume a predefined list.
            // Reusing an existing one if available, otherwise just rely on history data.
            // For now, let's try a common path or just skip user select prepopulation if complexity is high.
            // We'll try to fetch from a generic users endpoint if it exists, otherwise we wait.
            // Actually, we can fetch all sessions first and extract unique users from there for the filter.
            // But let's check /api/users or similar.
        } catch (error) {
            console.error('Failed to fetch users');
        }
    };

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);
            if (selectedUserId !== 'ALL') params.append('userId', selectedUserId);

            const res = await fetch(`/api/cash-session/history?${params.toString()}`);
            const data = await res.json();

            if (Array.isArray(data)) {
                setSessions(data);

                // Extract unique users for filter if we haven't fetched them separately
                const uniqueUsers = new Map();
                data.forEach((s: Session) => {
                    if (s.user && !uniqueUsers.has(s.userId)) {
                        uniqueUsers.set(s.userId, s.user);
                    }
                });
                setUsers(Array.from(uniqueUsers.values()) as User[]);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        if (sessions.length === 0) { toast.warning('Nenhuma sessão para exportar.'); return; }
        setXlsLoading(true);
        try {
            await exportToExcel({
                filename: `Historico_Sessoes_${new Date().toISOString().split('T')[0]}`,
                sheets: [{
                    sheetName: 'Sessões de Caixa',
                    columns: [
                        { header: 'Data Abertura', key: 'startTime', width: 20 },
                        { header: 'Utilizador', key: 'userName', width: 24 },
                        { header: 'Status', key: 'status', width: 12 },
                        { header: 'Fundo Inicial (AOA)', key: 'initialAmount', width: 22 },
                        { header: 'Total Calculado (AOA)', key: 'calculatedTotal', width: 24 },
                        { header: 'Total Declarado (AOA)', key: 'declaredTotal', width: 24 },
                        { header: 'Diferença (AOA)', key: 'difference', width: 20 },
                        { header: 'Faturas', key: 'invoices', width: 10 },
                        { header: 'Movimentos', key: 'transactions', width: 14 },
                    ],
                    rows: sessions.map(s => ({
                        startTime: new Date(s.startTime).toLocaleString('pt-AO'),
                        userName: s.user?.name || 'Desconhecido',
                        status: s.status === 'OPEN' ? 'Aberto' : 'Fechado',
                        initialAmount: s.initialAmount,
                        calculatedTotal: s.calculatedTotal || 0,
                        declaredTotal: s.declaredTotal ?? '',
                        difference: s.difference ?? '',
                        invoices: s._count?.invoices || 0,
                        transactions: s._count?.transactions || 0,
                    }))
                }]
            });
            toast.success('Excel guardado!');
        } catch { toast.error('Erro ao gerar Excel.'); }
        finally { setXlsLoading(false); }
    };

    const handleSavePDF = async () => {
        setPdfLoading(true);
        try {
            // @ts-ignore
            const html2pdf = (await import('html2pdf.js')).default;
            const el = document.getElementById('sessions-table');
            if (!el) return;
            await html2pdf().set({
                margin: 8, filename: `Historico_Sessoes_${new Date().toISOString().split('T')[0]}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const }
            }).from(el).save();
            toast.success('PDF guardado!');
        } catch { toast.error('Erro ao gerar PDF.'); }
        finally { setPdfLoading(false); }
    };

    return (
        <div className="flex flex-col gap-6 p-4 pb-20">
            <div className="flex flex-col gap-2">
                <Link href="/financeiro">
                    <Button variant="ghost" size="sm" className="w-fit text-gray-400 hover:text-white pl-0">
                        <ArrowLeft size={16} className="mr-2" /> Voltar
                    </Button>
                </Link>
                <div className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <History className="text-teal-400" /> Histórico de Sessões
                        </h1>
                        <p className="text-gray-400">Relatório de atividade de caixa por utilizador</p>
                    </div>
                    <Button onClick={handleExport} disabled={xlsLoading} variant="outline">
                        {xlsLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <FileSpreadsheet size={16} className="mr-2" />} Excel
                    </Button>
                    <Button onClick={handleSavePDF} disabled={pdfLoading} variant="outline" style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}>
                        {pdfLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Download size={16} className="mr-2" />} PDF
                    </Button>
                </div>
            </div>

            <Card className="p-4 bg-gray-900/50 border-gray-800">
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-sm text-gray-400 mb-1 block">Utilizador</label>
                        <select
                            className="w-full text-white bg-gray-800 border border-gray-700 rounded-md h-10 px-3 outline-none focus:border-teal-500"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                        >
                            <option value="ALL">Todos os Utilizadores</option>
                            {users.map(u => (
                                <option key={u.id || u.email} value={u.id || u.email}>{u.name || u.email}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <label className="text-sm text-gray-400 mb-1 block">De</label>
                        <input
                            type="date"
                            className="w-full text-white bg-gray-800 border border-gray-700 rounded-md h-10 px-3 outline-none focus:border-teal-500"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <label className="text-sm text-gray-400 mb-1 block">Até</label>
                        <input
                            type="date"
                            className="w-full text-white bg-gray-800 border border-gray-700 rounded-md h-10 px-3 outline-none focus:border-teal-500"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <Button onClick={fetchSessions} className="h-10 bg-teal-600 hover:bg-teal-700 text-white">
                        <Search size={18} />
                    </Button>
                </div>
            </Card>

            <Card className="p-0 border-gray-800 overflow-hidden" id="sessions-table">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-gray-900/80">
                            <TableRow>
                                <TableHead>Data/Hora Abertura</TableHead>
                                <TableHead>Utilizador</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Fundo Inicial</TableHead>
                                <TableHead>Total Calculado</TableHead>
                                <TableHead>Total Declarado</TableHead>
                                <TableHead>Diferença</TableHead>
                                <TableHead>Transações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={8} className="text-center py-8">Carregando...</TableCell></TableRow>
                            ) : sessions.length === 0 ? (
                                <TableRow><TableCell colSpan={8} className="text-center py-8 text-gray-500">Nenhuma sessão encontrada.</TableCell></TableRow>
                            ) : (
                                sessions.map(session => (
                                    <TableRow key={session.id} className="hover:bg-white/5 border-b border-gray-800">
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-white">
                                                    {new Date(session.startTime).toLocaleDateString('pt-AO')}
                                                </span>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(session.startTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                                                    {' - '}
                                                    {session.endTime ? new Date(session.endTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }) : '...'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-teal-300">{session.user?.name || 'Desconhecido'}</div>
                                            <div className="text-xs text-gray-500">{session.user?.email}</div>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${session.status === 'OPEN'
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-gray-700 text-gray-300'
                                                }`}>
                                                {session.status === 'OPEN' ? 'ABERTO' : 'FECHADO'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.initialAmount)}
                                        </TableCell>
                                        <TableCell className="font-bold text-white">
                                            {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.calculatedTotal || 0)}
                                        </TableCell>
                                        <TableCell>
                                            {session.declaredTotal != null ? (
                                                new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.declaredTotal)
                                            ) : '-'}
                                        </TableCell>
                                        <TableCell>
                                            {session.difference != null && session.difference !== 0 ? (
                                                <span className={`font-bold ${session.difference < 0 ? 'text-red-400' : 'text-green-400'}`}>
                                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(session.difference)}
                                                </span>
                                            ) : (
                                                <span className="text-gray-500">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2 text-xs">
                                                <span title="Faturas" className="px-2 py-0.5 bg-blue-900/30 text-blue-300 rounded border border-blue-800">
                                                    {session._count?.invoices || 0} Fat.
                                                </span>
                                                <span title="Transações" className="px-2 py-0.5 bg-purple-900/30 text-purple-300 rounded border border-purple-800">
                                                    {session._count?.transactions || 0} Mov.
                                                </span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
}
