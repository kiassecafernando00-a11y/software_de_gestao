'use client';

import { useState, useEffect, use } from 'react';
import {
    ArrowLeft, Printer, Mail, Phone, MapPin, Briefcase,
    Banknote, AlertCircle, Trash2, Save, X, Edit,
    FileText, User, Calendar, Upload, CheckCircle2,
    ChevronLeft, Download, Info
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
    ContextHeader,
    ActionButton,
    KPIItem,
    StatusBadge,
    SectionHeader,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';

// Custom CSS only for Print - Screen styles should come from global/components
const printStyles = `
  @media print {
    @page { size: A4 portrait; margin: 0; }
    
    * {
        color: black !important;
        text-shadow: none !important;
        box-shadow: none !important;
        -webkit-print-color-adjust: exact; 
        print-color-adjust: exact;
    }

    body, html, #__next, .main-page-wrapper {
        background-color: white !important;
        background: white !important;
        background-image: none !important;
        color: black !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100%;
        height: auto !important;
        font-family: 'Times New Roman', serif;
    }
    
    .no-print { display: none !important; }
    .print-only { display: block !important; }

    .print-container {
        background: white !important;
        padding: 20mm;
        width: 100%;
        max-width: 210mm;
        margin: 0 auto;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
    }

    .print-header {
        border-bottom: 2px solid #000;
        padding-bottom: 20px;
        margin-bottom: 40px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
    }

    .print-logo { height: 70px; object-fit: contain; filter: grayscale(100%); }
    
    .print-title {
        text-align: right;
        font-size: 24pt;
        font-weight: bold;
        color: #000;
        text-transform: uppercase;
        letter-spacing: 2px;
    }
    
    .print-subtitle {
        text-align: right;
        font-size: 10pt;
        color: #444;
        margin-top: 5px;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .print-profile {
        display: flex;
        gap: 30px;
        margin-bottom: 40px;
        align-items: center;
        border: 1px solid #000;
        padding: 20px;
    }
    
    .print-avatar {
        width: 150px;
        height: 150px;
        border: 1px solid #000;
        object-fit: cover;
    }

    .print-main-info h2 { font-size: 20pt; font-weight: bold; margin: 0; text-transform: uppercase; font-family: 'Times New Roman', serif; }
    .print-main-info p { font-size: 14pt; margin: 5px 0 0 0; color: #444; font-style: italic; }

    .print-section-title {
        font-size: 14pt;
        font-weight: bold;
        color: #000;
        border-bottom: 2px solid #000;
        margin: 30px 0 15px 0;
        padding-bottom: 5px;
        text-transform: uppercase;
    }

    .print-table { width: 100%; border-collapse: collapse; font-size: 12pt; }
    .print-table td { padding: 8px 0; vertical-align: top; border-bottom: 1px solid #ccc; }
    .print-label { font-size: 10pt; color: #666; display: block; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px; }
    .print-value { font-size: 12pt; color: #000; display: block; font-weight: normal; margin-top: 2px; }

    .print-footer-container {
        margin-top: auto;
        padding-top: 50px;
        page-break-inside: avoid;
    }

    .print-footer-text {
        font-size: 9pt; 
        color: #666; 
        margin-bottom: 20px; 
        text-align: center;
    }
    
    .signatures {
        display: flex;
        justify-content: space-between;
        margin-top: 30px;
    }
    
    .sig-line {
        border-top: 1px solid #000;
        width: 40%;
        text-align: center;
        padding-top: 10px;
        font-size: 10pt;
        font-weight: bold;
        text-transform: uppercase;
    }
  }
`;

export default function EmployeeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [employee, setEmployee] = useState<any>(null);
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<any>({});

    const [shifts, setShifts] = useState<any[]>([]);

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([fetchEmployee(), fetchSettings(), fetchShifts()]);
            setLoading(false);
        };
        loadData();
    }, [id]);

    const fetchShifts = async () => {
        try {
            const res = await fetch('/api/hr/shifts');
            if (res.ok) setShifts(await res.json());
        } catch (error) {
            console.error('Error fetching shifts', error);
        }
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const fetchEmployee = async () => {
        try {
            const res = await fetch(`/api/hr/employees/${id}`);
            if (res.ok) {
                const data = await res.json();
                setEmployee(data);
                const currentShiftId = data.shiftAssignments?.[0]?.shiftId || '';
                setFormData({ ...data, shiftId: currentShiftId });
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao carregar dados do funcionário');
        }
    };

    const handlePrint = () => window.print();

    const handleInputChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch(`/api/hr/employees/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const updated = await res.json();
                setEmployee(updated);
                const currentShiftId = updated.shiftAssignments?.[0]?.shiftId || '';
                setFormData({ ...updated, shiftId: currentShiftId });
                setIsEditing(false);
                toast.success('Funcionário atualizado com sucesso!');
            } else {
                toast.error('Erro ao salvar alterações.');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Tem certeza que deseja remover este funcionário? Esta ação não pode ser desfeita.')) return;

        try {
            const res = await fetch(`/api/hr/employees/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                toast.success('Funcionário removido.');
                router.push('/rh/funcionarios');
            } else {
                toast.error('Erro ao remover funcionário.');
            }
        } catch (error) {
            toast.error('Erro ao processar remoção.');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setLoading(true);
            const uploadData = new FormData();
            uploadData.append('file', file);

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: uploadData
            });

            if (!res.ok) throw new Error('Upload falhou');

            const data = await res.json();
            setFormData({ ...formData, [field]: data.url });
            toast.success('Arquivo anexado com sucesso!');
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Erro ao fazer upload do arquivo');
        } finally {
            setLoading(false);
        }
    };

    const formatDateForInput = (dateString: string) => {
        if (!dateString) return '';
        try {
            return new Date(dateString).toISOString().split('T')[0];
        } catch {
            return '';
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#f4f7f9] gap-4">
            <Loader2 className="animate-spin text-[#003366]" size={32} />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">A processar ficha técnica...</span>
        </div>
    );

    if (!employee) return (
        <div className="flex items-center justify-center min-h-screen bg-[#f4f7f9]">
            <StatusBadge status="error" label="Funcionário não encontrado" />
        </div>
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <style>{printStyles}</style>

            {/* ===================== SCREEN VIEW ===================== */}
            <div className="no-print flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                <div className="flex justify-between items-center">
                    <Link href="/rh/funcionarios" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-full bg-white border border-[#C8D1D9] flex items-center justify-center text-slate-500 group-hover:bg-[#f8fafc] group-hover:border-[#005FB8] group-hover:text-[#005FB8] transition-all shadow-sm">
                            <ChevronLeft size={16} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-[#005FB8]">Voltar para a Lista</span>
                    </Link>

                    <div className="flex gap-1">
                        {!isEditing ? (
                            <>
                                <ActionButton label="Editar" icon={Edit} variant="primary" onClick={() => setIsEditing(true)} />
                                <ActionButton label="Imprimir" icon={Printer} variant="secondary" onClick={handlePrint} />
                                <div className="w-[1px] h-8 bg-[#C8D1D9] mx-1" />
                                <ActionButton label="Eliminar" icon={Trash2} variant="danger" onClick={handleDelete} />
                            </>
                        ) : (
                            <>
                                <ActionButton
                                    label={isSaving ? "Gravando..." : "Gravar Tudo"}
                                    icon={Save}
                                    variant="primary"
                                    onClick={handleSave}
                                    disabled={isSaving}
                                />
                                <ActionButton
                                    label="Cancelar"
                                    icon={X}
                                    variant="ghost"
                                    onClick={() => { setIsEditing(false); setFormData(employee); }}
                                />
                            </>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    {/* Coluna Esquerda: Perfil e Resumo */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col items-center p-8 relative">
                            <div className="absolute top-0 left-0 w-full h-1 bg-[#005FB8]" />

                            <div className="relative group mb-6">
                                <div className="w-40 h-40 rounded-full border-4 border-[#f0f2f5] overflow-hidden bg-slate-100 shadow-md">
                                    {formData.photoUrl ? (
                                        <img src={formData.photoUrl} alt="Foto" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <User size={80} />
                                        </div>
                                    )}
                                </div>
                                {isEditing && (
                                    <label className="absolute bottom-1 right-1 w-10 h-10 bg-[#005FB8] text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-[#004a8f] transition-colors border-2 border-white">
                                        <Camera size={18} />
                                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'photoUrl')} />
                                    </label>
                                )}
                            </div>

                            {!isEditing ? (
                                <>
                                    <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight text-center">{employee.name}</h1>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-[#005FB8] mt-1 bg-blue-50 px-3 py-1 border border-blue-100">{employee.jobTitle || 'Sem Cargo'}</p>
                                </>
                            ) : (
                                <div className="w-full space-y-3">
                                    <ERPInput
                                        label="Nome Completo"
                                        value={formData.name || ''}
                                        onChange={e => handleInputChange('name', e.target.value)}
                                        placeholder="Nome do Funcionário"
                                    />
                                    <ERPInput
                                        label="Cargo / Função"
                                        value={formData.jobTitle || ''}
                                        onChange={e => handleInputChange('jobTitle', e.target.value)}
                                        placeholder="Ex: Contabilista Sénior"
                                    />
                                </div>
                            )}

                            <div className="w-full grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-[#f0f2f5]">
                                <div>
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block mb-1">CÓDIGO INTERNO</span>
                                    {isEditing ? (
                                        <ERPInput
                                            value={formData.employeeCode || ''}
                                            onChange={e => handleInputChange('employeeCode', e.target.value)}
                                        />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-800 font-mono tracking-wider">{employee.employeeCode || employee.id.substring(0, 6).toUpperCase()}</span>
                                    )}
                                </div>
                                <div>
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block mb-1">DATA ADMISSÃO</span>
                                    <span className="text-xs font-bold text-slate-800">{new Date(employee.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="col-span-2 mt-2">
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block mb-1">ESTADO ATUAL</span>
                                    {isEditing ? (
                                        <ERPSelect value={formData.status} onChange={e => handleInputChange('status', e.target.value)}>
                                            <option value="APPROVED">ATIVO</option>
                                            <option value="PENDING">PENDENTE</option>
                                            <option value="INACTIVE">INATIVO</option>
                                        </ERPSelect>
                                    ) : (
                                        <StatusBadge
                                            status={employee.status === 'APPROVED' ? 'success' : employee.status === 'PENDING' ? 'warning' : 'error'}
                                            label={employee.status === 'APPROVED' ? 'ATIVO' : employee.status === 'PENDING' ? 'PENDENTE' : 'INATIVO'}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Remuneração */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-6 relative overflow-hidden">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-sm bg-[#e8f5e9] flex items-center justify-center text-[#2e7d32]">
                                    <Banknote size={20} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Salário Base</span>
                                    <span className="text-[9px] text-slate-500 uppercase">Remuneração Fixa Mensal</span>
                                </div>
                            </div>

                            {isEditing ? (
                                <ERPInput
                                    type="number"
                                    className="text-xl font-bold text-[#1a5f2b]"
                                    value={formData.salary || ''}
                                    onChange={e => handleInputChange('salary', parseFloat(e.target.value))}
                                />
                            ) : (
                                <div className="text-2xl font-black text-[#1a5f2b] font-mono tracking-tight">
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(employee.salary || 0)}
                                </div>
                            )}

                            <div className="mt-4 flex items-center gap-2 text-[9px] text-slate-400 font-bold uppercase tracking-tighter bg-slate-50 p-2 border border-slate-100">
                                <Info size={12} className="text-slate-300" /> Valor bruto para cálculos fiscais e IRT.
                            </div>
                        </div>

                        {/* Configuração de Turno */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-sm bg-[#fff8e1] flex items-center justify-center text-[#f57c00]">
                                    <Clock size={20} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Escala de Horário</span>
                                    <span className="text-[9px] text-slate-500 uppercase">Turno Vinculado</span>
                                </div>
                            </div>

                            {isEditing ? (
                                <ERPSelect
                                    value={formData.shiftId || ''}
                                    onChange={e => handleInputChange('shiftId', e.target.value)}
                                >
                                    <option value="">Horário Geral (08:00 - 18:00)</option>
                                    {shifts.map(shift => (
                                        <option key={shift.id} value={shift.id}>
                                            {shift.name} ({shift.startTime} - {shift.endTime})
                                        </option>
                                    ))}
                                </ERPSelect>
                            ) : (
                                <div className="bg-[#fffdf7] border border-[#ffecb3] p-3">
                                    {(() => {
                                        const shift = shifts.find(s => s.id === formData.shiftId);
                                        return shift ? (
                                            <>
                                                <div className="text-xs font-black text-slate-800 uppercase tracking-tight">{shift.name}</div>
                                                <div className="text-[10px] font-bold text-[#f57c00] mt-0.5">{shift.startTime} <span className="text-slate-300">→</span> {shift.endTime}</div>
                                            </>
                                        ) : (
                                            <div className="text-[10px] font-bold text-slate-500 uppercase">Horário Comercial Padrão</div>
                                        );
                                    })()}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Coluna Direita: Informações Detalhadas */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">

                        {/* Dados Pessoais */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Dados Identitários" subtitle="Informações civis e de identificação oficial" />
                            <div className="p-6 grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <FormField label="NIF / Bilhete de Identidade" required>
                                        {isEditing ? (
                                            <ERPInput value={formData.nif || ''} onChange={e => handleInputChange('nif', e.target.value)} placeholder="00000000000" />
                                        ) : (
                                            <span className="text-xs font-bold text-slate-700 font-mono tracking-widest">{employee.nif || 'Não informado'}</span>
                                        )}
                                    </FormField>
                                </div>
                                <FormField label="Data de Nascimento">
                                    {isEditing ? (
                                        <ERPInput type="date" value={formatDateForInput(formData.birthDate)} onChange={e => handleInputChange('birthDate', e.target.value)} />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700">{employee.birthDate ? new Date(employee.birthDate).toLocaleDateString() : '-'}</span>
                                    )}
                                </FormField>
                                <FormField label="Género">
                                    {isEditing ? (
                                        <ERPSelect value={formData.gender || ''} onChange={e => handleInputChange('gender', e.target.value)}>
                                            <option value="">Selecione</option>
                                            <option value="MASCULINO">MASCULINO</option>
                                            <option value="FEMININO">FEMININO</option>
                                        </ERPSelect>
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700 uppercase tracking-tighter">{employee.gender || '-'}</span>
                                    )}
                                </FormField>
                                <FormField label="Estado Civil">
                                    {isEditing ? (
                                        <ERPSelect value={formData.maritalStatus || ''} onChange={e => handleInputChange('maritalStatus', e.target.value)}>
                                            <option value="">Selecione</option>
                                            <option value="SOLTEIRO">SOLTEIRO(A)</option>
                                            <option value="CASADO">CASADO(A)</option>
                                            <option value="DIVORCIADO">DIVORCIADO(A)</option>
                                            <option value="VIUVO">VIÚVO(A)</option>
                                        </ERPSelect>
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700 uppercase tracking-tighter">{employee.maritalStatus || '-'}</span>
                                    )}
                                </FormField>
                                <FormField label="Segurança (PIN Ponto)" hint="Código numérico para registro de presença via app">
                                    {isEditing ? (
                                        <ERPInput
                                            value={formData.pin || ''}
                                            onChange={e => handleInputChange('pin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                                            placeholder="Ex: 1234"
                                            className="font-mono tracking-[0.4em] text-center"
                                        />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700 font-mono tracking-[0.4em]">
                                            {employee.pin ? '••••••' : 'NÃO DEFINIDO'}
                                        </span>
                                    )}
                                </FormField>
                            </div>
                        </div>

                        {/* Contactos e Morada */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Contatos e Residência" subtitle="Canais de comunicação e endereço atual" />
                            <div className="p-6 grid grid-cols-2 gap-6">
                                <FormField label="Endereço de Email (Principal)">
                                    {isEditing ? (
                                        <ERPInput value={formData.email || ''} onChange={e => handleInputChange('email', e.target.value)} placeholder="email@exemplo.com" />
                                    ) : (
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <Mail size={14} className="text-slate-400" /> {employee.email || 'Não informado'}
                                        </div>
                                    )}
                                </FormField>
                                <FormField label="Contato Telefônico">
                                    {isEditing ? (
                                        <ERPInput value={formData.phone || ''} onChange={e => handleInputChange('phone', e.target.value)} placeholder="+244" />
                                    ) : (
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <Phone size={14} className="text-slate-400" /> {employee.phone || 'Não informado'}
                                        </div>
                                    )}
                                </FormField>
                                <div className="col-span-2">
                                    <FormField label="Morada Completa">
                                        {isEditing ? (
                                            <div className="flex gap-2">
                                                <ERPInput className="flex-1" placeholder="Rua / Bairro" value={formData.address || ''} onChange={e => handleInputChange('address', e.target.value)} />
                                                <ERPInput className="w-24" placeholder="Nº" value={formData.addressNumber || ''} onChange={e => handleInputChange('addressNumber', e.target.value)} />
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                                <MapPin size={14} className="text-slate-400" /> {employee.address || 'Não informado'} {employee.addressNumber ? `, Nº ${employee.addressNumber}` : ''}
                                            </div>
                                        )}
                                    </FormField>
                                </div>
                                <FormField label="Cidade / Município">
                                    {isEditing ? (
                                        <ERPInput value={formData.city || ''} onChange={e => handleInputChange('city', e.target.value)} />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700 uppercase">{employee.city || '-'}</span>
                                    )}
                                </FormField>
                                <FormField label="Província">
                                    {isEditing ? (
                                        <ERPInput value={formData.province || ''} onChange={e => handleInputChange('province', e.target.value)} />
                                    ) : (
                                        <span className="text-xs font-bold text-slate-700 uppercase">{employee.province || '-'}</span>
                                    )}
                                </FormField>
                            </div>
                        </div>

                        {/* Documentação */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Documentação Técnica" subtitle="Anexos e dados bancários para processamentos" />
                            <div className="p-6 grid grid-cols-2 gap-x-8 gap-y-6">
                                <div className="flex flex-col gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Currículo / Perfil Técnico</span>
                                    {isEditing ? (
                                        <ERPInput type="file" onChange={(e) => handleFileUpload(e, 'cvUrl')} />
                                    ) : (
                                        formData.cvUrl ? (
                                            <a href={formData.cvUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[10px] font-black uppercase text-[#005FB8] hover:underline">
                                                <FileText size={16} /> Abrir Curriculum Vitae
                                            </a>
                                        ) : <span className="text-[10px] font-bold text-slate-400 italic">Documento não associado</span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Cópia do BI / Identificação</span>
                                    {isEditing ? (
                                        <ERPInput type="file" onChange={(e) => handleFileUpload(e, 'documentUrl')} />
                                    ) : (
                                        formData.documentUrl ? (
                                            <a href={formData.documentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[10px] font-black uppercase text-[#005FB8] hover:underline">
                                                <FileText size={16} /> Ver Identificação Digital
                                            </a>
                                        ) : <span className="text-[10px] font-bold text-slate-400 italic">Documento não associado</span>
                                    )}
                                </div>

                                <div className="col-span-2 pt-4 border-t border-[#f0f2f5]">
                                    <FormField label="Coordenadas Bancárias (IBAN)">
                                        {isEditing ? (
                                            <ERPInput
                                                value={formData.bankDetails || ''}
                                                onChange={e => handleInputChange('bankDetails', e.target.value)}
                                                placeholder="AO06..."
                                                className="font-mono tracking-wider"
                                            />
                                        ) : (
                                            <div className="bg-[#f0f9ff] border border-[#bae6ff] p-3 text-xs font-black text-[#003d5c] font-mono tracking-widest">
                                                {employee.bankDetails || 'IBAN NÃO REGISTRADO NO SISTEMA'}
                                            </div>
                                        )}
                                    </FormField>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* ===================== PRINT VIEW (OFFICIAL FICHA TÉCNICA) ===================== */}
            <div className="print-only print-container">
                <div className="print-header">
                    <div className="flex items-center gap-4">
                        {settings?.logoUrl && <img src={settings.logoUrl} className="print-logo" alt="Logo" />}
                        <div>
                            <div className="text-[10pt] font-black uppercase">{settings?.companyName || 'Nome da Empresa'}</div>
                            <div className="text-[9pt] text-slate-600">{settings?.address || 'Endereço da Empresa'}</div>
                            <div className="text-[9pt] text-slate-600">NIF: {settings?.nif} | Tel: {settings?.phone}</div>
                        </div>
                    </div>
                    <div>
                        <div className="print-title">Ficha Técnica</div>
                        <div className="print-subtitle">CONFIDENCIAL • RECURSOS HUMANOS</div>
                    </div>
                </div>

                <div className="print-profile">
                    <div className="print-avatar-container">
                        {employee.photoUrl ? (
                            <img src={employee.photoUrl} className="print-avatar" alt="Foto" />
                        ) : (
                            <div className="w-[120px] h-[120px] bg-slate-100 flex items-center justify-center border border-slate-300 text-slate-300 font-bold">FOTO</div>
                        )}
                    </div>
                    <div className="print-main-info">
                        <h2 className="font-serif text-3xl font-black">{employee.name}</h2>
                        <p className="text-xl italic text-slate-600 font-serif">{employee.jobTitle}</p>
                        <div className="mt-4 px-3 py-1 border border-slate-900 inline-block font-mono text-[10pt]">
                            ID: {employee.employeeCode || employee.id.substring(0, 6).toUpperCase()}
                        </div>
                    </div>
                    <div className="ml-auto text-right">
                        <span className="print-label">Status do Vínculo</span>
                        <span className="print-value uppercase font-black">{employee.status === 'APPROVED' ? 'ATIVO' : 'INATIVO'}</span>
                    </div>
                </div>

                <div className="print-section-title">1. Dados de Identificação</div>
                <table className="print-table">
                    <tbody>
                        <tr>
                            <td width="33%">
                                <span className="print-label">NIF / BI</span>
                                <span className="print-value">{employee.nif || '-'}</span>
                            </td>
                            <td width="33%">
                                <span className="print-label">Data de Nascimento</span>
                                <span className="print-value">{employee.birthDate ? new Date(employee.birthDate).toLocaleDateString() : '-'}</span>
                            </td>
                            <td width="33%">
                                <span className="print-label">Gênero</span>
                                <span className="print-value">{employee.gender || '-'}</span>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <span className="print-label">Nacionalidade</span>
                                <span className="print-value">Angolana</span>
                            </td>
                            <td>
                                <span className="print-label">Estado Civil</span>
                                <span className="print-value">{employee.maritalStatus || '-'}</span>
                            </td>
                            <td>
                                <span className="print-label">Data de Admissão</span>
                                <span className="print-value">{new Date(employee.createdAt).toLocaleDateString()}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div className="print-section-title">2. Contatos e Endereço</div>
                <table className="print-table">
                    <tbody>
                        <tr>
                            <td width="50%">
                                <span className="print-label">Email Corporativo</span>
                                <span className="print-value">{employee.email}</span>
                            </td>
                            <td width="50%">
                                <span className="print-label">Telefone</span>
                                <span className="print-value">{employee.phone || '-'}</span>
                            </td>
                        </tr>
                        <tr>
                            <td colSpan={2}>
                                <span className="print-label">Endereço Residencial</span>
                                <span className="print-value">{employee.address}, {employee.addressNumber} - {employee.city}/{employee.province}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div className="print-section-title">3. Dados Contratuais e Bancários</div>
                <table className="print-table">
                    <tbody>
                        <tr>
                            <td width="40%">
                                <span className="print-label">Salário Base Mensal</span>
                                <span className="print-value font-black">{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(employee.salary || 0)}</span>
                            </td>
                            <td width="60%">
                                <span className="print-label">Coordenadas Bancárias (IBAN)</span>
                                <span className="print-value font-mono">{employee.bankDetails || 'NÃO CADASTRADO'}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div className="print-footer-container">
                    <div className="print-footer-text">
                        Documento processado eletronicamente por {settings?.companyName} em {new Date().toLocaleDateString()}.
                    </div>
                    <div className="signatures">
                        <div className="sig-line">Assinatura do Colaborador</div>
                        <div className="sig-line">Departamento de R.H.</div>
                    </div>
                </div>
            </div>

        </div>
    );
}
