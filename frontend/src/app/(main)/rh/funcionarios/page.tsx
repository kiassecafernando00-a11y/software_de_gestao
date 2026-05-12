'use client';

import { useState, useEffect } from 'react';
import {
    Users, Plus, Search, Filter,
    Briefcase, Phone, Mail, ChevronRight, UserPlus,
    IdCard, DollarSign, BadgeCheck, ShieldAlert, FileText
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
    ContextHeader,
    FilterBar,
    ActionButton,
    KPIItem,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';

export default function EmployeesPage() {
    const router = useRouter();
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await fetch('/api/hr/employees');
            if (res.ok) {
                const data = await res.json();
                setEmployees(data);
            } else {
                toast.error('Erro ao actualizar lista de equipa');
            }
        } catch (error) {
            console.error(error);
            toast.error('Falha na ligação ao servidor de RH');
        } finally {
            setLoading(false);
        }
    };

    const filtered = employees.filter(e =>
        (e.name?.toLowerCase().includes(search.toLowerCase()) || false) ||
        (e.email?.toLowerCase().includes(search.toLowerCase()) || false) ||
        (e.jobTitle?.toLowerCase().includes(search.toLowerCase()) || false) ||
        (e.employeeCode?.toLowerCase().includes(search.toLowerCase()) || false)
    );

    const formatCurrencyAO = (val: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div className="flex flex-col h-full bg-[#f4f7f9] animate-fade-in overflow-hidden">
            {/* Header Corporativo */}
            <ContextHeader
                icon={Users}
                title="Quadro de Pessoal e Talentos"
                subtitle="Gestão estratégica de capital humano e contratos activos"
                breadcrumb={['SISTEMA', 'RH', 'FUNCIONÁRIOS']}
                onRefresh={fetchEmployees}
                loading={loading}
                rightContent={
                    <ActionButton
                        icon={UserPlus}
                        label="Admitir Colaborador"
                        variant="primary"
                        onClick={() => router.push('/rh/funcionarios/novo')}
                    />
                }
            />

            {/* Strip de KPIs Rápidos */}
            <div className="flex bg-white border-b border-[#C8D1D9] divide-x divide-[#C8D1D9]">
                <KPIItem
                    label="Total Equipa"
                    value={employees.length}
                    subLabel="Colaboradores registados"
                    highlight
                />
                <KPIItem
                    label="Contratos Activos"
                    value={employees.filter(e => e.status === 'APPROVED').length}
                    subLabel="Em plena actividade"
                    trend="up"
                    trendValue="98%"
                />
                <KPIItem
                    label="Custo Mensal Est."
                    value={formatCurrencyAO(employees.reduce((acc, e) => acc + (e.salary || 0), 0))}
                    subLabel="Encargo salarial base"
                />
                <KPIItem
                    label="Vagas em Aberto"
                    value="4"
                    subLabel="Processo de recrutamento"
                />
            </div>

            {/* Barra de Filtros e Pesquisa */}
            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="PESQUISAR POR NOME, CÓDIGO OU CARGO..."
                totalRecords={filtered.length}
            >
                <ActionButton icon={Filter} label="Filtros Avançados" />
                <ActionButton icon={FileText} label="Exportar PDF" />
            </FilterBar>

            {/* Content Area com Tabela Premium */}
            <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                <div className="bg-white border border-[#C8D1D9] shadow-sm">
                    <table className="erp-table">
                        <thead>
                            <tr>
                                <th className="w-12 text-center">#</th>
                                <th>COLABORADOR</th>
                                <th>FUNÇÃO / CARGO</th>
                                <th>REDE / CONTACTOS</th>
                                <th>VENCIMENTO BASE</th>
                                <th className="text-center">ESTADO</th>
                                <th className="text-center w-20">ACÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={7} className="h-12 bg-slate-50/50" />
                                    </tr>
                                ))
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                                            <ShieldAlert size={48} strokeWidth={1} />
                                            <p className="text-[10px] font-black uppercase tracking-widest">Nenhum registo localizado</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((emp, idx) => (
                                    <tr key={emp.id} className="group">
                                        <td className="text-center font-mono text-[9px] text-slate-400">{idx + 1}</td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-100 border border-[#C8D1D9] flex items-center justify-center overflow-hidden">
                                                    {emp.photoUrl ? (
                                                        <img src={emp.photoUrl} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Users size={14} className="text-slate-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-800 uppercase tracking-tighter leading-none">{emp.name}</p>
                                                    <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">ID: {emp.employeeCode || '---'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <Briefcase size={10} className="text-[#005FB8]" />
                                                <span className="text-[10px] font-bold text-slate-600 uppercase italic">{emp.jobTitle || 'N/D'}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex flex-col gap-0.5">
                                                <div className="flex items-center gap-2 text-[9px] font-medium text-slate-500 lowercase">
                                                    <Mail size={10} /> {emp.email || '---'}
                                                </div>
                                                <div className="flex items-center gap-2 text-[9px] font-bold text-slate-700">
                                                    <Phone size={10} /> {emp.mobilePhone || emp.phone || '---'}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#003366] font-mono">
                                                <DollarSign size={10} />
                                                {formatCurrencyAO(emp.salary || 0)}
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <StatusBadge
                                                status={emp.status === 'APPROVED' ? 'success' : 'warning'}
                                                label={emp.status === 'APPROVED' ? 'Activo' : 'Pendente'}
                                            />
                                        </td>
                                        <td className="text-center">
                                            <button
                                                onClick={() => router.push(`/rh/funcionarios/${emp.id}`)}
                                                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-[#005FB8] transition-colors border border-transparent hover:border-[#C8D1D9]"
                                            >
                                                <ChevronRight size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer de Status de Página */}
            <div className="h-8 bg-white border-t border-[#C8D1D9] flex items-center px-4 justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Base de Dados Sincronizada</span>
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">
                    Página 1 de 1 <span className="mx-2">|</span> {filtered.length} Registros Localizados
                </div>
            </div>
        </div>
    );
}
