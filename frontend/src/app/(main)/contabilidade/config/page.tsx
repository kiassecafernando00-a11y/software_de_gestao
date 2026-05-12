'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Settings,
    Save,
    RotateCcw,
    Shield,
    Globe,
    Lock,
    Unlock,
    ChevronRight,
    ArrowLeft,
    CheckCircle2,
    DollarSign,
    Target,
    Zap,
    Scale,
    ShieldCheck,
    Coins,
    Key,
    Database,
    Bell,
    Eye,
    Plus,
    RefreshCw
} from 'lucide-react';
import {
    ERPPageWrapper,
    ContextHeader,
    FilterBar,
    KPIItem,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea,
    StatusBadge
} from '@/components/ui/ERPPageWrapper';
import { toast } from 'sonner';

export default function ConfigPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            toast.success('Configurações contabilísticas guardadas com sucesso!');
        }, 1500);
    };

    return (
        <ERPPageWrapper>
            <ContextHeader
                icon={Settings}
                title="Configurações do Sistema"
                subtitle="Parâmetros de Motor Contabilístico, Fiscalidade e Segurança"
                breadcrumb={['Sistema', 'Contabilidade', 'Configurações']}
                onBack={() => router.push('/contabilidade')}
                onRefresh={() => { }}
                loading={loading}
            />

            {/* Config Stats */}
            <div className="bg-white border-b border-[#C8D1D9] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100 shadow-sm shrink-0">
                <KPIItem
                    label="Estado do Motor"
                    value="Ativo"
                    icon={Zap}
                    highlight
                />
                <KPIItem
                    label="Nível de Segurança"
                    value="Máximo"
                    icon={ShieldCheck}
                    trend="up"
                    trendValue="Auditado"
                />
                <KPIItem
                    label="Moedas Ativas"
                    value="4"
                    icon={Coins}
                />
                <KPIItem
                    label="Backup Cloud"
                    value="Sincronizado"
                    icon={Database}
                    trend="neutral"
                    trendValue="14:22"
                />
            </div>

            <FilterBar>
                <div className="flex gap-2">
                    <ActionButton
                        icon={RotateCcw}
                        label="Restaurar Padrão"
                        variant="secondary"
                        onClick={() => { }}
                    />
                    <ActionButton
                        icon={Save}
                        label={loading ? "Guardando..." : "Guardar Alterações"}
                        variant="primary"
                        onClick={handleSave}
                        disabled={loading}
                    />
                </div>
            </FilterBar>

            <div className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
                <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 pb-20">

                    {/* IVA & Tax Logic */}
                    <div className="space-y-6">
                        <SectionHeader
                            icon={Scale}
                            title="Integração de IVA & Impostos"
                            subtitle="Configurações de reporte tributário"
                        />
                        <div className="grid grid-cols-1 gap-6 p-8 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                                <div>
                                    <h4 className="text-[13px] font-black text-[#003366] uppercase tracking-tight">Apuração Automática de IVA</h4>
                                    <p className="text-[11px] text-slate-400 font-bold leading-tight mt-1 uppercase tracking-widest">Cálculo em tempo real nos Diários.</p>
                                </div>
                                <StatusBadge status="success" label="ATIVADO" />
                            </div>

                            <FormField label="Regime de IVA Padrão" required>
                                <ERPSelect defaultValue="geral">
                                    <option value="geral">Regime Geral (Transitório)</option>
                                    <option value="exclusao">Regime de Exclusão</option>
                                    <option value="simplificado">Regime Simplificado</option>
                                </ERPSelect>
                            </FormField>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="NIF Autoridade Tributária">
                                    <ERPInput defaultValue="5000214856" mono className="font-black" />
                                </FormField>
                                <FormField label="Código Entidade AGT">
                                    <ERPInput defaultValue="001-A" mono className="font-black" />
                                </FormField>
                            </div>
                        </div>
                    </div>

                    {/* Currency & Exchange Rates */}
                    <div className="space-y-6">
                        <SectionHeader
                            icon={Coins}
                            title="Moedas & Câmbios"
                            subtitle="Gestão multi-moeda e taxas BNA"
                        />
                        <div className="grid grid-cols-1 gap-6 p-8 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <h4 className="text-[13px] font-black text-[#003366] uppercase tracking-tight">Moeda Base do Sistema</h4>
                                    <p className="text-[11px] text-slate-400 font-bold mt-1 uppercase tracking-widest">Kwanza Angolano (AOA)</p>
                                </div>
                                <div className="text-xl font-black text-[#003366]">AOA</div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-[13px] font-black text-slate-800 uppercase tracking-tight">Actualização Automática</h4>
                                    <p className="text-[11px] text-slate-400 font-bold leading-tight mt-1 uppercase tracking-widest">Sincronização diária com BNA.</p>
                                </div>
                                <StatusBadge status="info" label="SYNCHED" />
                            </div>

                            <div className="space-y-3">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    Taxas de Conversão Actuais <RefreshCw size={10} />
                                </p>
                                <div className="grid grid-cols-3 gap-3">
                                    {['USD / 825.00', 'EUR / 895.40', 'ZAR / 44.20'].map(rate => (
                                        <div key={rate} className="bg-slate-50 border border-[#C8D1D9] p-3 text-center shadow-inner">
                                            <span className="text-[11px] font-black text-[#003366] mono tracking-tighter">{rate}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Closing & Lock Periods */}
                    <div className="space-y-6">
                        <SectionHeader
                            icon={Lock}
                            title="Fecho de Contas & Bloqueios"
                            subtitle="Controlo de integridade temporal"
                        />
                        <div className="grid grid-cols-1 gap-6 p-8 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                                <div>
                                    <h4 className="text-[13px] font-black text-red-600 uppercase tracking-tight">Bloqueio de Exercício Anterior</h4>
                                    <p className="text-[11px] text-slate-400 font-bold leading-tight mt-1 uppercase tracking-widest">Impedir lançamentos retroactivos.</p>
                                </div>
                                <StatusBadge status="danger" label="BLOQUEADO" />
                            </div>

                            <FormField label="Data Limite de Alterações">
                                <ERPInput type="date" defaultValue="2024-12-31" className="font-black" />
                            </FormField>

                            <div className="p-4 bg-orange-50 border border-orange-200">
                                <p className="text-[11px] text-orange-800 font-bold flex gap-3">
                                    <Shield size={16} />
                                    <span>
                                        Qualquer alteração antes desta data exige autorização administrativa de Nível 3 e gera log de auditoria crítico.
                                    </span>
                                </p>
                            </div>

                            <ActionButton
                                icon={Zap}
                                label="Assistente de Encerramento Anual"
                                variant="secondary"
                                fullWidth
                            />
                        </div>
                    </div>

                    {/* Audit & Security */}
                    <div className="space-y-6">
                        <SectionHeader
                            icon={ShieldCheck}
                            title="Segurança & Auditoria"
                            subtitle="Proteção e rastro de conformidade"
                        />
                        <div className="grid grid-cols-1 gap-6 p-8 bg-white border border-[#C8D1D9] shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                                <div>
                                    <h4 className="text-[13px] font-black text-[#003366] uppercase tracking-tight">Log de Auditoria Estrito</h4>
                                    <p className="text-[11px] text-slate-400 font-bold leading-tight mt-1 uppercase tracking-widest">Registo de IP e Hardware em cada acção.</p>
                                </div>
                                <StatusBadge status="success" label="ACTIVO" />
                            </div>

                            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                                <div className="flex gap-4 items-center">
                                    <div className="p-3 bg-slate-100 text-[#003366] border border-slate-200"><Key size={20} /></div>
                                    <div>
                                        <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-tight">Autenticação 2FA</h4>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Obrigatória para exportação de Balanços.</p>
                                    </div>
                                </div>
                                <StatusBadge status="success" label="ON" />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex gap-4 items-center">
                                    <div className="p-3 bg-slate-100 text-[#003366] border border-slate-200"><Database size={20} /></div>
                                    <div>
                                        <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-tight">Backup Contínuo na Cloud</h4>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Último snapshot: 14:22</p>
                                    </div>
                                </div>
                                <div className="text-[11px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 border border-emerald-100">SINCRONIZADO</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </ERPPageWrapper>
    );
}
