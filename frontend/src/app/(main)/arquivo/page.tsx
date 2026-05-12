'use client';

import { useState, useEffect } from 'react';
import { Archive, ChevronRight, Calendar, SearchX, ArrowUpRight, Clock } from 'lucide-react';
import Link from 'next/link';
import {
    ContextHeader,
    FilterBar,
    KPIItem,
    SectionHeader,
    ERPSelect
} from '@/components/ui/ERPPageWrapper';

interface DailyStat {
    date: string;
    count: number;
    total: number;
    weekday: string;
    month: number;
    year: number;
}

const fmtCurrency = (n: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(n);
const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export default function ArchivePage() {
    const [days, setDays] = useState<DailyStat[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState<string>('all');
    const [selectedMonth, setSelectedMonth] = useState<string>('all');
    const [selectedWeekday, setSelectedWeekday] = useState<string>('all');

    const fetchData = () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedYear !== 'all') params.append('year', selectedYear);
        if (selectedMonth !== 'all') params.append('month', selectedMonth);
        fetch(`/api/archive/days?${params.toString()}`)
            .then(res => res.json())
            .then(data => { if (Array.isArray(data)) setDays(data); })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchData();
    }, [selectedYear, selectedMonth]);

    const filteredDays = days.filter(d => {
        const sl = searchTerm.toLowerCase();
        const matchSearch = !sl || d.date.includes(sl) || d.weekday.toLowerCase().includes(sl) || new Date(d.date).toLocaleDateString().includes(searchTerm);
        const matchWeekday = selectedWeekday === 'all' || d.weekday === selectedWeekday;
        return matchSearch && matchWeekday;
    });

    const groupedByMonth: Record<string, DailyStat[]> = {};
    filteredDays.forEach(day => {
        const key = `${months[day.month - 1]} ${day.year}`;
        if (!groupedByMonth[key]) groupedByMonth[key] = [];
        groupedByMonth[key].push(day);
    });

    const totalInvoices = filteredDays.reduce((s, d) => s + d.count, 0);
    const totalAmount = filteredDays.reduce((s, d) => s + d.total, 0);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9]">
            <ContextHeader
                icon={Archive}
                title="Histórico de Facturação"
                subtitle="Consulta de documentos arquivados por data e período"
                breadcrumb={['Sistema', 'Arquivo']}
                onRefresh={fetchData}
                loading={loading}
            />

            {/* KPI Strip */}
            <div className="flex bg-white border-b border-[#C8D1D9] divide-x divide-[#C8D1D9]">
                <KPIItem label="Total Facturado (Filtro)" value={fmtCurrency(totalAmount)} highlight />
                <KPIItem label="Documentos no Período" value={totalInvoices} trend="neutral" trendValue="Referência" />
                <KPIItem label="Anos em Arquivo" value="3" subLabel="2024 - 2026" />
                <div className="flex-1" />
                <div className="p-4 px-6 flex items-center gap-2">
                    <Clock size={14} className="text-slate-400" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Última Refresca: Agora</span>
                </div>
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Pesquisar por data ou dia..."
                totalRecords={filteredDays.length}
                leftContent={
                    <div className="flex gap-2 ml-2">
                        <div className="w-32">
                            <ERPSelect value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
                                <option value="all">Todos os Anos</option>
                                <option value="2024">2024</option>
                                <option value="2025">2025</option>
                                <option value="2026">2026</option>
                            </ERPSelect>
                        </div>
                        <div className="w-32">
                            <ERPSelect value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
                                <option value="all">Todos os Meses</option>
                                {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                            </ERPSelect>
                        </div>
                        <div className="w-32">
                            <ERPSelect value={selectedWeekday} onChange={e => setSelectedWeekday(e.target.value)}>
                                <option value="all">Todos os Dias</option>
                                {weekdays.map(wd => <option key={wd} value={wd}>{wd}</option>)}
                            </ERPSelect>
                        </div>
                    </div>
                }
            />

            <div className="flex-1 overflow-y-auto p-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-3">
                        <div className="w-6 h-6 border-2 border-[#003366] border-t-transparent animate-spin" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">A carregar arquivo...</span>
                    </div>
                ) : Object.keys(groupedByMonth).length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-4">
                        <div className="p-6 bg-slate-100/50 rounded-full">
                            <SearchX size={48} strokeWidth={1} />
                        </div>
                        <div className="text-center">
                            <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest">Nenhum registro encontrado</p>
                            <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Tente ajustar os parâmetros de filtragem cima</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {Object.entries(groupedByMonth).map(([monthYear, dayList]) => (
                            <div key={monthYear}>
                                <SectionHeader
                                    icon={Calendar}
                                    title={monthYear}
                                    subtitle={`${dayList.length} dias processados`}
                                />

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 mt-4">
                                    {dayList.map(day => (
                                        <Link key={day.date} href={`/arquivo/${day.date}`} className="no-underline group">
                                            <div className="bg-white border border-[#C8D1D9] p-4 hover:border-[#003366] hover:shadow-md transition-all relative overflow-hidden flex flex-col gap-2">
                                                <div className="flex justify-between items-start">
                                                    <span className="text-[8px] font-black text-[#003366] uppercase tracking-widest">{day.weekday}</span>
                                                    <ArrowUpRight size={12} className="text-slate-300 group-hover:text-[#003366] transition-colors" />
                                                </div>

                                                <div className="mt-1">
                                                    <h4 className="text-lg font-black text-slate-800 leading-none tracking-tighter">
                                                        {new Date(day.date).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' })}
                                                    </h4>
                                                </div>

                                                <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                                                    <div>
                                                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Docs</p>
                                                        <p className="text-[10px] font-black text-slate-700">{day.count}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Volume</p>
                                                        <p className="text-[9px] font-black text-emerald-600 font-mono">{fmtCurrency(day.total).replace('AOA', '')}</p>
                                                    </div>
                                                </div>

                                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-slate-100 group-hover:bg-[#003366] transition-colors" />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
