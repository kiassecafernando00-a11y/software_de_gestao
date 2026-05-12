'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft, Printer, Save, FileText, CheckCircle2,
    RefreshCw, User, Calendar, DollarSign, PenTool, LayoutTemplate,
    Info, Settings2, FileCheck, Layers, ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    ERPTextarea,
    ERPSelect
} from '@/components/ui/ERPPageWrapper';

// Print Styles safely injected
const printStyles = `
  @media print {
    @page { size: A4 portrait; margin: 0; }
    body { background: white !important; }
    body * { visibility: hidden; }
    #printable-content, #printable-content * { 
        visibility: visible; 
        color: black !important;
        background: white !important;
    }
    #printable-content {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        margin: 0;
        padding: 0;
        min-height: 100vh;
        z-index: 9999;
    }
    ::-webkit-scrollbar { display: none; }
    .no-print { display: none !important; }
  }
`;

export default function DocumentGeneratorPage({ params }: { params: Promise<{ type: string }> }) {
    const { type } = use(params);
    const router = useRouter();

    const [step, setStep] = useState<'EDIT' | 'PREVIEW'>('EDIT');
    const [loading, setLoading] = useState(true);

    // Data Sources
    const [users, setUsers] = useState<any[]>([]);
    const [company, setCompany] = useState<any>(null);
    const [customTemplate, setCustomTemplate] = useState<any>(null);

    // Form State
    const [selectedUserId, setSelectedUserId] = useState('');
    const [formData, setFormData] = useState<any>({
        date: new Date().toISOString().split('T')[0],
        duration: 12, // for fixed contract
        salary: 0,
        jobTitle: '',
        infractionDetails: '', // for disciplinary
        disciplinaryAction: [] // for disciplinary checkboxes
    });

    // Load Initial Data
    useEffect(() => {
        const load = async () => {
            try {
                const isUuid = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/.test(type);

                const promises: any[] = [
                    fetch('/api/admin/users'),
                    fetch('/api/settings')
                ];

                if (isUuid) {
                    promises.push(fetch('/api/rh/documents'));
                }

                const results = await Promise.all(promises);
                const uRes = results[0];
                const cRes = results[1];

                if (uRes.ok) setUsers(await uRes.json());
                if (cRes.ok) setCompany(await cRes.json());

                if (isUuid && results[2]?.ok) {
                    const templates = await results[2].json();
                    const found = templates.find((t: any) => t.id === type);
                    if (found) setCustomTemplate(found);
                }

            } catch (error) {
                console.error("Error loading data", error);
                toast.error("Erro ao carregar dados.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [type]);

    // Helper: Auto-fill data when user is selected
    const handleUserSelect = (id: string) => {
        setSelectedUserId(id);
        const user = users.find(u => u.id === id);
        if (user) {
            setFormData((prev: any) => ({
                ...prev,
                name: user.name,
                nif: user.nif || user.identityCardNumber,
                address: user.address,
                jobTitle: user.jobTitle,
                salary: user.salary || 0,
                startDate: user.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0]
            }));
            toast.success(`Dados de ${user.name} carregados.`);
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    // Safe Date Helpers
    const safeDate = (d: string) => {
        try {
            if (!d) return "DATA INVÁLIDA";
            return new Date(d).toLocaleDateString('pt-AO', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch { return "DATA INVÁLIDA"; }
    };

    const formatMoney = (val: number) => {
        try {
            return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(isNaN(val) ? 0 : val);
        } catch { return "0,00 Kz"; }
    };

    // Template Renderers
    const renderDocumentContent = () => {
        if (customTemplate) {
            let content = customTemplate.content || '';
            if (formData.name) content = content.replace(/{{nome}}/gi, formData.name);
            if (formData.nif) content = content.replace(/{{nif}}/gi, formData.nif);
            return <div dangerouslySetInnerHTML={{ __html: content }} />;
        }

        const docContainerStyle: any = { fontFamily: '"Times New Roman", Times, serif', color: 'black', lineHeight: '1.6', fontSize: '12pt', textAlign: 'justify' };
        const titleStyle: any = { fontSize: '18pt', fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase', textDecoration: 'underline', textUnderlineOffset: '4px', marginBottom: '2rem' };
        const pStyle: any = { marginBottom: '1rem', textIndent: '2rem' };
        const signatureContainer: any = { marginTop: '4rem', display: 'flex', justifyContent: 'space-between', padding: '0 2rem' };
        const signatureLine: any = { borderTop: '1px solid black', width: '40%', textAlign: 'center', fontSize: '10pt', paddingTop: '0.5rem', fontWeight: 'bold', textTransform: 'uppercase' };

        switch (type) {
            case 'contract_unlimited':
                return (
                    <div style={docContainerStyle}>
                        <h2 style={titleStyle}>Contrato de Trabalho<br /><span style={{ fontSize: '14pt', textDecoration: 'none' }}>(Tempo Indeterminado)</span></h2>
                        <p style={{ marginBottom: '1.5rem' }}><strong>PRIMEIRO:</strong> <strong>{company?.companyName || 'A EMPRESA'}</strong>, com sede em {company?.address}, NIF {company?.nif}, adiante designada por <strong>ENTIDADE EMPREGADORA</strong>.</p>
                        <p style={{ marginBottom: '2rem' }}><strong>SEGUNDO:</strong> <strong>{formData.name || '.......................'}</strong>, portador do NIF/BI {formData.nif || '................'}, residente em {formData.address || '................'}, adiante designado por <strong>TRABALHADOR</strong>.</p>
                        <p style={pStyle}>É celebrado o presente contrato de trabalho, que se rege pelas seguintes cláusulas:</p>
                        <div style={{ marginLeft: '1rem' }}>
                            <p style={pStyle}><strong>CLÁUSULA 1ª (Função):</strong> O Trabalhador é admitido para exercer as funções de <strong>{formData.jobTitle}</strong>, ou outras afins funcionalmente ligadas, para as quais tenha qualificação profissional.</p>
                            <p style={pStyle}><strong>CLÁUSULA 2ª (Remuneração):</strong> Pelo seu trabalho, a Entidade Empregadora pagará ao Trabalhador o salário base mensal de <strong>{formatMoney(formData.salary)}</strong>.</p>
                            <p style={pStyle}><strong>CLÁUSULA 3ª (Início e Duração):</strong> Este contrato tem início em <strong>{safeDate(formData.startDate)}</strong> e é celebrado por tempo indeterminado.</p>
                            <p style={pStyle}><strong>CLÁUSULA 4ª (Local de Trabalho):</strong> O local de trabalho será nas instalações da empresa em {company?.address}, sem prejuízo de deslocações inerentes às suas funções.</p>
                            <p style={pStyle}><strong>CLÁUSULA 5ª (Horário):</strong> O horário de trabalho será de 40 horas semanais, distribuídas de acordo com as necessidades de serviço e dentro dos limites legais.</p>
                            <p style={pStyle}><strong>CLÁUSULA 6ª (Deveres):</strong> O Trabalhador compromete-se a cumprir as suas funções com zelo, lealdade e assiduidade, observando as normas de higiene e segurança no trabalho.</p>
                            <p style={pStyle}><strong>CLÁUSULA 7ª (Disposições Finais):</strong> Em tudo o que este contrato for omisso, aplicar-se-á a Lei Geral do Trabalho da República de Angola.</p>
                        </div>
                        <p style={{ marginTop: '3rem', textAlign: 'center' }}>Luanda, aos {safeDate(formData.date)}</p>
                        <div style={signatureContainer}>
                            <div style={signatureLine}>A Entidade Empregadora</div>
                            <div style={signatureLine}>O Trabalhador</div>
                        </div>
                    </div>
                );
            case 'contract_fixed':
                const endDate = new Date(formData.startDate || Date.now());
                endDate.setMonth(endDate.getMonth() + (parseInt(formData.duration) || 12));
                return (
                    <div style={docContainerStyle}>
                        <h2 style={titleStyle}>Contrato de Trabalho<br /><span style={{ fontSize: '14pt', textDecoration: 'none' }}>(A Termo Certo)</span></h2>
                        <p style={{ marginBottom: '1.5rem' }}>Entre <strong>{company?.companyName}</strong>, adiante designada por Primeira Outorgante, e <strong>{formData.name}</strong>, adiante designado por Segundo Outorgante.</p>
                        <div style={{ marginLeft: '1rem' }}>
                            <p style={pStyle}><strong>1. Objeto:</strong> O Segundo Outorgante é contratado para desempenhar as funções de <strong>{formData.jobTitle}</strong>, sob autoridade e direção da Primeira Outorgante.</p>
                            <p style={pStyle}><strong>2. Duração:</strong> O contrato é celebrado pelo prazo certo de <strong>{formData.duration} meses</strong>, com início em <strong>{safeDate(formData.startDate)}</strong> e termo previsto para <strong>{safeDate(endDate.toISOString())}</strong>.</p>
                            <p style={pStyle}><strong>3. Motivo da Contratação:</strong> A contratação a termo deve-se a necessidade temporária de serviço / projeto específico.</p>
                            <p style={pStyle}><strong>4. Retribuição:</strong> O vencimento mensal ilíquido será de <strong>{formatMoney(formData.salary)}</strong>, sujeito aos descontos legais.</p>
                            <p style={pStyle}><strong>5. Renovação:</strong> O contrato renova-se automaticamente por iguais períodos se nenhuma das partes o denunciar por escrito com a antecedência mínima prevista na Lei.</p>
                        </div>
                        <p style={{ marginTop: '3rem', textAlign: 'center' }}>Celebrado em Luanda, aos {safeDate(formData.date)}</p>
                        <div style={signatureContainer}>
                            <div style={signatureLine}>A Gerência</div>
                            <div style={signatureLine}>O Colaborador</div>
                        </div>
                    </div>
                );
            case 'declaration_service':
                return (
                    <div style={{ ...docContainerStyle, fontSize: '14pt', lineHeight: '2' }}>
                        <h2 style={{ ...titleStyle, fontSize: '24pt', marginBottom: '4rem' }}>DECLARAÇÃO DE SERVIÇO</h2>
                        <p style={pStyle}>
                            Para os devidos efeitos, e a pedido do interessado, declaramos que o(a) Sr(a). <strong>{formData.name}</strong>, portador(a) do Bilhete de Identidade / NIF nº <strong>{formData.nif}</strong>, é colaborador(a) desta empresa desde <strong>{safeDate(formData.startDate)}</strong>.
                        </p>
                        <p style={pStyle}>
                            Mais declaramos que o mesmo(a) desempenha as funções de <strong>{formData.jobTitle}</strong>, auferindo um vencimento mensal de <strong>{formatMoney(formData.salary)}</strong>, demonstrando sempre zelo e profissionalismo no exercício das suas atividades.
                        </p>
                        <p style={pStyle}>
                            Não constando nada em contrário nos nossos registos até à presente data, passamos a presente declaração que vai devidamente assinada e autenticada com o carimbo a óleo em uso nesta instituição.
                        </p>
                        <p style={{ marginTop: '4rem', textAlign: 'center' }}>Luanda, {safeDate(formData.date)}</p>
                        <div style={{ ...signatureContainer, marginTop: '6rem', justifyContent: 'center' }}>
                            <div style={{ ...signatureLine, width: '60%' }}>
                                Assinatura e Carimbo da Administração
                            </div>
                        </div>
                    </div>
                );
            case 'disciplinary':
                return (
                    <div style={docContainerStyle}>
                        <h2 style={{ ...titleStyle, color: '#b91c1c', textDecoration: 'none', borderBottom: '3px solid #b91c1c', paddingBottom: '0.5rem', display: 'inline-block' }}>NOTA DISCIPLINAR</h2>
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>Ref: RH/DISC/{new Date().getFullYear()}</div>
                        <div style={{ marginBottom: '2rem', padding: '1.5rem', border: '1px solid #ccc', backgroundColor: '#f9fafb' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '0.5rem' }}>
                                <strong>COLABORADOR:</strong> <span>{formData.name}</span>
                                <strong>CARGO:</strong> <span>{formData.jobTitle}</span>
                                <strong>DATA DO FACTO:</strong> <span>{safeDate(formData.date)}</span>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '11pt', fontWeight: 'bold', textTransform: 'uppercase', backgroundColor: '#e5e7eb', padding: '0.5rem', borderLeft: '4px solid black', marginBottom: '1rem' }}>1. Descrição dos Factos</h3>
                        <div style={{ minHeight: '150px', border: '1px solid #e5e7eb', padding: '1rem', marginBottom: '2rem', whiteSpace: 'pre-wrap' }}>
                            {formData.infractionDetails || '(Descreva aqui detalhadamente a infração cometida, local e hora...)'}
                        </div>
                        <h3 style={{ fontSize: '11pt', fontWeight: 'bold', textTransform: 'uppercase', backgroundColor: '#e5e7eb', padding: '0.5rem', borderLeft: '4px solid black', marginBottom: '1rem' }}>2. Enquadramento Legal e Medida</h3>
                        <p style={{ marginBottom: '2rem' }}>A conduta acima descrita viola os deveres do trabalhador previstos na Lei Geral do Trabalho e no Regulamento Interno da empresa. Em consequência, decide-se aplicar a seguinte medida disciplinar (a preencher):</p>
                        <div style={{ borderBottom: '1px solid black', height: '30px', marginBottom: '10px' }}></div>
                        <div style={{ borderBottom: '1px solid black', height: '30px', marginBottom: '10px' }}></div>
                        <div style={signatureContainer}>
                            <div style={signatureLine}>Departamento de RH</div>
                            <div style={signatureLine}>Recebi a Notificação<br /><span style={{ fontSize: '8pt', fontWeight: 'normal' }}>(O Trabalhador)</span></div>
                        </div>
                    </div>
                );
            default:
                return <div>Selecione um tipo de documento válido ou carregue um modelo customizado.</div>;
        }
    };

    const getTitle = () => {
        if (customTemplate) return customTemplate.title;
        switch (type) {
            case 'contract_unlimited': return 'Contrato Indeterminado';
            case 'contract_fixed': return 'Contrato Termo Certo';
            case 'declaration_service': return 'Declaração de Serviço';
            case 'disciplinary': return 'Nota Disciplinar';
            default: return 'Documento';
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9] animate-fade-in overflow-hidden h-screen">
            <style>{printStyles}</style>

            <div className="flex flex-col gap-6 p-6 h-full">

                {/* Header Section */}
                <ContextHeader
                    title={getTitle()}
                    subtitle={`Gerador técnico de ${getTitle().toLowerCase()} para fins jurídicos e administrativos`}
                    action={
                        <div className="flex gap-2">
                            <ActionButton label="CANCELAR" icon={ArrowLeft} variant="secondary" onClick={() => router.back()} />
                            <ActionButton
                                label="IMPRIMIR ORIGINAL"
                                icon={Printer}
                                variant="primary"
                                onClick={() => {
                                    if (customTemplate || selectedUserId || formData.name) window.print();
                                    else toast.error('Preencha os dados do colaborador primeiro');
                                }}
                            />
                        </div>
                    }
                />

                <div className="flex-1 flex gap-6 overflow-hidden min-h-0">

                    {/* Left: Input Panel */}
                    <div className="w-[450px] bg-white border border-[#C8D1D9] shadow-sm flex flex-col overflow-hidden no-print">
                        <div className="p-4 border-b border-slate-100 bg-[#fafbfc] flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-900">
                                <Settings2 size={16} />
                                <span className="text-[11px] font-black uppercase tracking-widest">Parâmetros do Documento</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">

                            <div className="flex flex-col gap-4">
                                <SectionHeader title="IDENTIFICAÇÃO RÁPIDA" icon={User} />
                                <FormField label="Localizar Colaborador">
                                    <ERPSelect value={selectedUserId} onChange={(e) => handleUserSelect(e.target.value)}>
                                        <option value="">-- Seleção Manual ou Busca --</option>
                                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                    </ERPSelect>
                                </FormField>
                            </div>

                            <div className="flex flex-col gap-4">
                                <SectionHeader title="DADOS DA MINUTA" icon={PenTool} />
                                <div className="grid grid-cols-1 gap-4">
                                    <FormField label="Nome Completo para Registro">
                                        <ERPInput value={formData.name || ''} onChange={(e) => handleInputChange('name', e.target.value)} />
                                    </FormField>

                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField label="Cargo / Função">
                                            <ERPInput value={formData.jobTitle || ''} onChange={(e) => handleInputChange('jobTitle', e.target.value)} />
                                        </FormField>
                                        <FormField label="NIF / Identidade">
                                            <ERPInput value={formData.nif || ''} onChange={(e) => handleInputChange('nif', e.target.value)} />
                                        </FormField>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField label="Salário Base (Kz)">
                                            <ERPInput
                                                type="number"
                                                value={formData.salary || ''}
                                                onChange={(e) => handleInputChange('salary', parseFloat(e.target.value) || 0)}
                                            />
                                        </FormField>
                                        <FormField label="Data de Início">
                                            <ERPInput
                                                type="date"
                                                value={formData.startDate}
                                                onChange={(e) => handleInputChange('startDate', e.target.value)}
                                            />
                                        </FormField>
                                    </div>

                                    {type === 'contract_fixed' && (
                                        <FormField label="Duração do Termo (Meses)">
                                            <ERPInput
                                                type="number"
                                                value={formData.duration || ''}
                                                onChange={(e) => handleInputChange('duration', parseInt(e.target.value) || 0)}
                                            />
                                        </FormField>
                                    )}

                                    {type === 'disciplinary' && (
                                        <FormField label="Descrição pormenorizada da infração">
                                            <ERPTextarea
                                                className="min-h-[120px]"
                                                value={formData.infractionDetails}
                                                onChange={(e) => handleInputChange('infractionDetails', e.target.value)}
                                            />
                                        </FormField>
                                    )}

                                    <FormField label="Data de Emissão do Documento">
                                        <ERPInput
                                            type="date"
                                            value={formData.date}
                                            onChange={(e) => handleInputChange('date', e.target.value)}
                                        />
                                    </FormField>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-50 border border-slate-100 flex gap-3 rounded-sm shadow-inner">
                                <Info size={16} className="text-slate-400 shrink-0" />
                                <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed tracking-tight">
                                    O documento ao lado é atualizado em tempo real. Você pode clicar no texto da pré-visualização para fazer pequenos ajustes manuais antes da impressão definitiva.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Document Preview */}
                    <div className="flex-1 bg-white border border-[#C8D1D9] shadow-sm flex flex-col overflow-hidden relative">
                        <div className="p-4 border-b border-slate-100 bg-[#fafbfc] flex items-center justify-between no-print">
                            <div className="flex items-center gap-2 text-slate-900">
                                <FileCheck size={16} />
                                <span className="text-[11px] font-black uppercase tracking-widest text-[#005FB8]">Visualização de Impressão (Fiel ao A4)</span>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-1.5 text-[9px] font-black text-emerald-600 uppercase">
                                    <CheckCircle2 size={12} /> Papel Timbrado Ativo
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-slate-100/50 p-12 custom-scrollbar">
                            <div
                                id="printable-content"
                                contentEditable
                                suppressContentEditableWarning={true}
                                className="w-[210mm] min-h-[297mm] mx-auto bg-white shadow-2xl p-[25mm] relative outline-none cursor-text"
                            >
                                {/* Header Timbrado Simulation */}
                                <div className="text-center border-b-2 border-slate-900 pb-6 mb-12">
                                    <h1 className="text-2xl font-black uppercase tracking-tighter text-slate-900 font-serif">
                                        {company?.companyName || 'NOME DA EMPRESA'}
                                    </h1>
                                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-2 font-sans">
                                        {company?.address || 'ENDEREÇO DA EMPRESA'}
                                    </p>
                                </div>

                                {renderDocumentContent()}

                                <div className="absolute bottom-8 left-0 w-full text-center no-print">
                                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">
                                        SOFTWARE DE GESTÃO INTELIGENTE • KIASOFT
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Split Overlay Decoration */}
                        <div className="absolute top-0 right-0 w-12 h-full bg-gradient-to-l from-white/10 to-transparent pointer-events-none no-print" />
                    </div>
                </div>
            </div>
        </div>
    );
}
