'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    Plus,
    ChevronDown,
    Book,
    RefreshCw,
    Layers,
    FileText,
    ChevronRight,
    Map,
    ShieldCheck,
    Download
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    ActionButton,
    ERPTable,
    StatusBadge,
    SectionHeader
} from '@/components/ui/ERPPageWrapper';

export default function PlanoContasPage() {
    const router = useRouter();
    const [accounts, setAccounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedClasses, setExpandedClasses] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);

    const classes = [
        { id: 1, name: 'MEIOS FIXOS E INVESTIMENTOS' },
        { id: 2, name: 'EXISTÊNCIAS' },
        { id: 3, name: 'TERCEIROS' },
        { id: 4, name: 'MEIOS MONETÁRIOS' },
        { id: 5, name: 'CAPITAL E RESERVAS' },
        { id: 6, name: 'PROVEITOS E GANHOS' },
        { id: 7, name: 'CUSTOS E PERDAS' },
        { id: 8, name: 'RESULTADOS DO EXERCÍCIO' }
    ];

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/accounting/accounts');
            if (res.ok) {
                const data = await res.json();
                setAccounts(data);
            }
        } catch (error) {
            toast.error('Erro ao carregar o plano de contas');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const toggleClass = (id: number) => {
        setExpandedClasses(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const filteredAccounts = accounts.filter(acc =>
        acc.code.includes(searchTerm) ||
        acc.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getAccountsInClass = (classId: number) => {
        return filteredAccounts.filter(acc => acc.code.startsWith(classId.toString()));
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Map}
                title="Plano Geral de Contas (PGC AO)"
                subtitle="Matriz Normativa e Estrutura de Lançamentos"
                breadcrumb={['Módulos', 'Contabilidade', 'Plano de Contas']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={fetchAccounts}
                loading={loading}
                statusText={loading ? "LENDO PGC..." : "MATRIZ ACTIVA"}
                statusOk={!loading}
            >
                <ActionButton
                    icon={Download}
                    label="Exportar PGC"
                    variant="primary"
                    onClick={() => toast.info('A preparar PDF do Plano de Contas...')}
                />
            </ContextHeader>

            <FilterBar
                searchPlaceholder="Pesquisar por conta ou código..."
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                totalRecords={accounts.length}
            >
                <ActionButton icon={Plus} label="Adicionar Rubrica" variant="secondary" />
                <ActionButton icon={RefreshCw} label="Sincronizar" variant="secondary" onClick={fetchAccounts} />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1400px] mx-auto space-y-3 pb-20">
                    {classes.map((cls) => {
                        const classAccounts = getAccountsInClass(cls.id);
                        if (classAccounts.length === 0 && searchTerm) return null;
                        const isExpanded = expandedClasses.includes(cls.id) || searchTerm.length > 0;

                        return (
                            <div key={cls.id} className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden">
                                <div
                                    onClick={() => toggleClass(cls.id)}
                                    className={`px-6 py-4 flex items-center justify-between cursor-pointer transition-all ${isExpanded ? 'bg-slate-50 border-b border-[#C8D1D9]' : 'hover:bg-slate-50/50'}`}
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-[#003366] text-white flex items-center justify-center font-black text-lg border border-white/10 shadow-md">
                                            {cls.id}
                                        </div>
                                        <div>
                                            <h3 className="text-[13px] font-black text-[#003366] uppercase tracking-tight">{cls.name}</h3>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                                {classAccounts.length} CONTAS MAPEADAS NA CLASSE {cls.id}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        {isExpanded && classAccounts.length > 0 && (
                                            <div className="hidden md:flex gap-4 border-r border-slate-200 pr-6 mr-6">
                                                <div className="text-right">
                                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">MOVIMENTOS</p>
                                                    <p className="text-[11px] font-black text-slate-600 uppercase tracking-tighter leading-none">ATIVO</p>
                                                </div>
                                            </div>
                                        )}
                                        <ChevronDown
                                            size={20}
                                            className={`text-slate-300 transition-transform duration-500 ${isExpanded ? 'rotate-180 text-[#003366]' : ''}`}
                                        />
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="animate-in slide-in-from-top-2 duration-300">
                                        <ERPTable
                                            headers={['CÓDIGO', 'DESIGNAÇÃO DA CONTA', 'NATUREZA SALDO', 'CONFORMIDADE', '']}
                                        >
                                            {classAccounts.map((acc, idx) => (
                                                <tr key={acc.id} className="hover:bg-blue-50/30 transition-colors border-b border-slate-50 last:border-0">
                                                    <td className="px-6 py-3.5 border-r border-slate-50 w-40">
                                                        <span className={`text-[12px] font-black font-mono tracking-tighter ${acc.code.includes('.') ? 'text-slate-400' : 'text-[#005FB8]'}`}>
                                                            {acc.code}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5 border-r border-slate-50">
                                                        <div className="flex items-center gap-3">
                                                            {!acc.code.includes('.') && <Book size={14} className="text-slate-300" />}
                                                            <span className={`text-[12px] uppercase tracking-tight ${acc.code.includes('.') ? 'font-bold text-slate-600' : 'font-black text-slate-900'}`}>
                                                                {acc.name}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3.5 border-r border-slate-50 w-48 text-center">
                                                        <StatusBadge
                                                            status={acc.type === 'ASSET' ? 'success' : 'danger'}
                                                            label={acc.type === 'ASSET' ? 'DEVEDORA' : 'CREDORA'}
                                                        />
                                                    </td>
                                                    <td className="px-6 py-3.5 border-r border-slate-50 w-40 text-center">
                                                        <div className="flex items-center justify-center gap-1.5 text-emerald-600 font-black text-[9px] uppercase tracking-widest">
                                                            <ShieldCheck size={12} /> AGT VALID
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-center w-20">
                                                        <button className="p-2 hover:bg-[#003366] hover:text-white text-slate-400 transition-all border border-slate-100 hover:border-[#003366] shadow-sm">
                                                            <ChevronRight size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </ERPTable>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {filteredAccounts.length === 0 && !loading && (
                        <div className="py-32 flex flex-col items-center justify-center bg-white border border-[#C8D1D9] shadow-inner mt-10">
                            <Layers size={64} className="text-slate-100 mb-6" />
                            <h4 className="text-[14px] font-black text-slate-300 uppercase tracking-[0.3em]">Nenhuma rubrica encontrada</h4>
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-2">Ajuste os filtros de pesquisa para localizar a conta</p>
                        </div>
                    )}
                </div>
            </div>
        </ERPPageWrapper>
    );
}
