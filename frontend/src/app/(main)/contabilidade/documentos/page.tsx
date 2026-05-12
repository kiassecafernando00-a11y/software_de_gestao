'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    FileText,
    Download,
    Eye,
    Plus,
    MoreHorizontal,
    File,
    Image as ImageIcon,
    FileSpreadsheet,
    Calendar,
    SearchX,
    FolderOpen,
    ArrowUpRight,
    Library,
    HardDrive,
    Database,
    ShieldCheck,
    CloudUpload,
    ChevronRight,
    Search
} from 'lucide-react';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    KPIItem,
    ActionButton,
    StatusBadge,
    ERPTable,
    SectionHeader
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

interface Documento {
    id: number;
    name: string;
    type: string;
    size: string;
    date: string;
    category: string;
    status: 'success' | 'warning' | 'info';
    statusLabel: string;
}

export default function DocumentsPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('Todos');

    const [documentos] = useState<Documento[]>([
        { id: 1, name: 'Relatório Trimestral Q1.pdf', type: 'PDF', size: '2.4 MB', date: '2026-02-28', category: 'Relatórios', status: 'success', statusLabel: 'Seguro' },
        { id: 2, name: 'Faturas Fornecedores Fev.xlsx', type: 'Excel', size: '1.1 MB', date: '2026-02-25', category: 'Faturas', status: 'success', statusLabel: 'Seguro' },
        { id: 3, name: 'Comprovativo Pagamento.png', type: 'Imagem', size: '850 KB', date: '2026-02-20', category: 'Pagamentos', status: 'warning', statusLabel: 'Revisar' },
        { id: 4, name: 'Contrato Social_v2.pdf', type: 'PDF', size: '4.8 MB', date: '2026-02-15', category: 'Legal', status: 'success', statusLabel: 'Seguro' },
        { id: 5, name: 'Balancete Geral_2025.zip', type: 'Arquivo', size: '12.5 MB', date: '2026-01-10', category: 'Arquivo', status: 'success', statusLabel: 'Seguro' },
    ]);

    const filtered = documentos.filter(doc =>
        (activeTab === 'Todos' || doc.category === activeTab) &&
        doc.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'PDF': return <FileText size={18} className="text-rose-500" />;
            case 'Excel': return <FileSpreadsheet size={18} className="text-emerald-600" />;
            case 'Imagem': return <ImageIcon size={18} className="text-blue-500" />;
            default: return <File size={18} className="text-slate-400" />;
        }
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Library}
                title="Repositório de Documentos Digitais"
                subtitle="Arquivo Centralizado para Auditoria, Fiscalidade e Conformidade AGT"
                breadcrumb={['Módulos', 'Contabilidade', 'Documentos']}
                onBack={() => router.push('/contabilidade')}
                statusText="ENCRIPTADO"
                statusOk={true}
            >
                <ActionButton icon={CloudUpload} label="Carregar Arquivo" variant="primary" />
            </ContextHeader>

            {/* KPIs & Storage Status Premium v3 */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="DOCUMENTOS INDEXADOS"
                    value={documentos.length}
                    highlight
                    icon={Database}
                />
                <KPIItem
                    label="ESPAÇO EM NUVEM"
                    value="45%"
                    icon={HardDrive}
                    trend="neutral"
                    trendValue="ESTÁVEL"
                />
                <KPIItem
                    label="INTEGRIDADE HASH"
                    value="100%"
                    icon={ShieldCheck}
                />
                <div className="p-6 flex flex-col justify-center bg-slate-50/20">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Quota de Armazenamento</span>
                    <div className="w-full h-1.5 bg-slate-100 overflow-hidden border border-slate-200">
                        <div className="h-full bg-[#003366] transition-all duration-1000" style={{ width: '45%' }} />
                    </div>
                    <div className="flex justify-between mt-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">2.1 GB / 5.0 GB</span>
                        <span className="text-[9px] font-black text-[#003366] uppercase">NORMAL</span>
                    </div>
                </div>
            </div>

            <FilterBar
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Pesquisar por nome ou metadados..."
                totalRecords={filtered.length}
                leftContent={
                    <div className="flex gap-1 ml-6 items-center overflow-x-auto no-scrollbar py-1">
                        {['Todos', 'Relatórios', 'Faturas', 'Pagamentos', 'Legal'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${activeTab === tab
                                    ? 'bg-[#003366] text-white border-[#003366] shadow-sm'
                                    : 'bg-white text-slate-500 border-[#C8D1D9] hover:bg-slate-50 hover:border-slate-400'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                }
            >
                <ActionButton icon={FolderOpen} label="Nova Pasta" variant="secondary" />
                <ActionButton icon={Download} label="Baixar Seleção" variant="secondary" />
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <div className="max-w-[1600px] mx-auto pb-20">
                    <ERPTable headers={['FICHEIRO / NOME', 'FORMATO', 'TAMANHO', 'CATEGORIA', 'SUBMISSÃO', 'INTEGRIDADE', '']}>
                        {filtered.length > 0 ? filtered.map((doc) => (
                            <tr key={doc.id} className="group hover:bg-blue-50/30 border-b border-slate-50 last:border-0 transition-all">
                                <td className="px-6 py-4 border-r border-slate-50">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-white border border-slate-200 group-hover:border-[#003366] group-hover:bg-[#003366] group-hover:text-white transition-all shadow-sm">
                                            {getFileIcon(doc.type)}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[13px] font-black text-slate-800 uppercase tracking-tight group-hover:text-[#003366] transition-colors">{doc.name}</span>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">ID: DOC-00{doc.id}-2026</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-32 text-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-100 px-2.5 py-1 border border-slate-200">{doc.type}</span>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-32 text-center">
                                    <span className="text-[11px] font-black text-slate-600 mono">{doc.size}</span>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-44">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]" />
                                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-tighter">{doc.category}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-48">
                                    <div className="flex items-center gap-2 text-slate-400 group-hover:text-slate-600 transition-colors">
                                        <Calendar size={12} />
                                        <span className="text-[11px] font-black uppercase tracking-widest">{new Date(doc.date).toLocaleDateString('pt-AO')}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 border-r border-slate-50 w-40 text-center">
                                    <StatusBadge status={doc.status} label={doc.statusLabel.toUpperCase()} />
                                </td>
                                <td className="px-6 py-4 text-center w-24">
                                    <div className="flex gap-2 justify-center">
                                        <button className="p-2 hover:bg-[#003366] hover:text-white text-slate-400 border border-slate-100 hover:border-[#003366] transition-all shadow-sm">
                                            <Eye size={14} />
                                        </button>
                                        <button className="p-2 hover:bg-emerald-600 hover:text-white text-slate-400 border border-slate-100 hover:border-emerald-600 transition-all shadow-sm">
                                            <Download size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={7} className="py-32 text-center relative overflow-hidden bg-white">
                                    <div className="absolute inset-0 opacity-[0.03] flex items-center justify-center -rotate-12 pointer-events-none">
                                        <Search size={400} />
                                    </div>
                                    <div className="flex flex-col items-center gap-6 relative z-10">
                                        <div className="p-8 bg-slate-50 border border-dashed border-slate-200">
                                            <SearchX size={64} strokeWidth={1} className="text-slate-200" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[14px] font-black uppercase tracking-[0.3em] text-slate-400">Repositório Vazio</p>
                                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">Nenhum registro corresponde aos critérios de pesquisa</p>
                                        </div>
                                        <button
                                            onClick={() => { setSearchTerm(''); setActiveTab('Todos'); }}
                                            className="px-6 py-2 bg-[#003366] text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-lg"
                                        >
                                            Resetar Filtros Analíticos
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </ERPTable>

                    {/* Quick Access Folders Grid Premium v3 */}
                    <div className="mt-16">
                        <SectionHeader
                            icon={FolderOpen}
                            title="ESTRUTURA HIERÁRQUICA DE ARQUIVO"
                            subtitle="Acesso segmentado por departamento e exercício fiscal"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-8">
                            {[
                                { name: 'Contabilidade 2026', count: '145 ficheiros', color: 'border-blue-500', text: 'text-blue-600' },
                                { name: 'Auditoria Fiscal', count: '28 ficheiros', color: 'border-emerald-500', text: 'text-emerald-600' },
                                { name: 'Actas de Direção', count: '12 ficheiros', color: 'border-amber-500', text: 'text-amber-600' },
                                { name: 'RH & Contratos', count: '56 ficheiros', color: 'border-rose-500', text: 'text-rose-600' }
                            ].map((folder, idx) => (
                                <div key={idx} className="bg-white border border-[#C8D1D9] p-8 group hover:border-[#003366] hover:shadow-xl transition-all cursor-pointer relative overflow-hidden">
                                    <div className="flex justify-between items-start mb-8">
                                        <div className={`p-4 bg-slate-50 border-l-4 ${folder.color} ${folder.text} group-hover:bg-[#003366] group-hover:text-white transition-all shadow-sm`}>
                                            <FolderOpen size={28} />
                                        </div>
                                        <div className="p-2 bg-slate-50 text-slate-300 group-hover:text-[#003366] transition-colors">
                                            <ArrowUpRight size={14} />
                                        </div>
                                    </div>
                                    <h4 className="text-[13px] font-black text-slate-800 uppercase tracking-tight truncate mb-1 group-hover:text-[#003366] transition-colors">{folder.name}</h4>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{folder.count}</p>

                                    <div className="mt-6 flex items-center gap-2 text-[9px] font-black text-[#003366] opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 uppercase tracking-widest">
                                        Abrir Diretório <ChevronRight size={10} />
                                    </div>

                                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-10 transition-all duration-700 pointer-events-none" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </ERPPageWrapper>
    );
}
