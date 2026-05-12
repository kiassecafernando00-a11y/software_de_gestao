'use client';

import { useState } from 'react';
import {
    ArrowLeft, User, Save, MapPin, FileText, CreditCard,
    Smartphone, Mail, Briefcase, Calendar, Building2,
    Image as ImageIcon, X, Upload, Camera, ChevronLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import {
    ContextHeader,
    ActionButton,
    SectionHeader,
    FormField,
    ERPInput,
    ERPSelect,
    ERPTextarea
} from '@/components/ui/ERPPageWrapper';

export default function NewEmployeePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form State (Angola Fields)
    const [form, setForm] = useState({
        photoUrl: '',
        employeeCode: '',
        name: '',
        nif: '',
        identityCardNumber: '',
        maritalStatus: 'SOLTEIRO',
        birthDate: '',
        gender: 'MASCULINO',
        jobTitle: '',
        address: '',
        addressNumber: '',
        addressComplement: '',
        neighborhood: '',
        city: '',
        province: 'Luanda',
        phone: '',
        mobilePhone: '',
        emailPersonal: '',
        notes: '',
        salary: '',
        bankDetails: '',
        documentUrl: '',
        cvUrl: '',
        idCardUrl: ''
    });

    const handleFileUpload = async (file: File, type: 'photo' | 'document' | 'cv' | 'idCard') => {
        const formData = new FormData();
        formData.append('file', file);
        const toastId = toast.loading('Fazendo upload...');

        try {
            const res = await fetch('/api/upload', { method: 'POST', body: formData });
            if (res.ok) {
                const data = await res.json();
                if (type === 'photo') setForm(prev => ({ ...prev, photoUrl: data.url }));
                if (type === 'idCard') setForm(prev => ({ ...prev, idCardUrl: data.url }));
                if (type === 'cv') setForm(prev => ({ ...prev, cvUrl: data.url }));
                if (type === 'document') setForm(prev => ({ ...prev, documentUrl: data.url }));
                toast.success('Upload concluído!', { id: toastId });
            } else {
                toast.error('Erro no upload', { id: toastId });
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro de conexão', { id: toastId });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/hr/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            if (res.ok) {
                toast.success('Colaborador cadastrado com sucesso!');
                router.push('/rh/funcionarios');
            } else {
                toast.error('Erro ao salvar dados.');
            }
        } catch (error) {
            toast.error('Erro de servidor.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f4f7f9]">
            <div className="flex flex-col gap-6 p-6 animate-fade-in shadow-inner">

                {/* Header Navigation & Actions */}
                <div className="flex justify-between items-center bg-white p-4 border border-[#C8D1D9] shadow-sm">
                    <div className="flex flex-col">
                        <Link href="/rh/funcionarios" className="flex items-center gap-2 group mb-1">
                            <ChevronLeft size={14} className="text-slate-400 group-hover:text-[#005FB8]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:text-[#005FB8]">Lista de Funcionários</span>
                        </Link>
                        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                            Admissão de Novo Colaborador
                        </h1>
                    </div>

                    <div className="flex gap-2">
                        <ActionButton
                            label="Cancelar"
                            icon={X}
                            variant="ghost"
                            onClick={() => router.back()}
                        />
                        <ActionButton
                            label={loading ? "Salvando..." : "Finalizar Cadastro"}
                            icon={Save}
                            variant="primary"
                            onClick={handleSubmit}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    {/* Coluna Esquerda: Foto e Resumo Rápido */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">

                        <div className="bg-white border border-[#C8D1D9] shadow-sm p-8 flex flex-col items-center relative">
                            <div className="absolute top-0 left-0 w-full h-1 bg-[#005FB8]" />
                            <SectionHeader title="Foto de Perfil" subtitle="Imagem oficial para o crachá" />

                            <div className="relative group mt-6">
                                <div className="w-48 h-48 rounded-full border-4 border-[#f0f2f5] overflow-hidden bg-slate-50 shadow-md flex items-center justify-center">
                                    {form.photoUrl ? (
                                        <img src={form.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center text-slate-300">
                                            <User size={80} />
                                            <span className="text-[10px] font-black uppercase tracking-tighter mt-2 text-slate-400">Sem Foto</span>
                                        </div>
                                    )}
                                </div>
                                <label className="absolute bottom-2 right-2 w-12 h-12 bg-[#005FB8] text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-[#004a8f] transition-colors border-4 border-white">
                                    <Camera size={20} />
                                    <input type="file" className="hidden" accept="image/*" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'photo') }} />
                                </label>
                            </div>

                            <div className="w-full space-y-4 mt-8 pt-8 border-t border-[#f0f2f5]">
                                <FormField label="Código de Funcionário" required>
                                    <ERPInput
                                        value={form.employeeCode}
                                        onChange={e => setForm({ ...form, employeeCode: e.target.value })}
                                        placeholder="EX: EMP-001"
                                        className="font-mono"
                                    />
                                </FormField>
                                <FormField label="Cargo / Função" required>
                                    <ERPInput
                                        value={form.jobTitle}
                                        onChange={e => setForm({ ...form, jobTitle: e.target.value })}
                                        placeholder="Ex: Analista de Sistemas"
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Dados Financeiros */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Contratação" subtitle="Condições salariais e bancárias" />
                            <div className="p-6 space-y-4">
                                <FormField label="Salário Base Mensal (Kz)" required>
                                    <ERPInput
                                        type="number"
                                        value={form.salary}
                                        onChange={e => setForm({ ...form, salary: e.target.value })}
                                        placeholder="0.00"
                                        className="text-lg font-bold text-[#1a5f2b]"
                                    />
                                </FormField>
                                <FormField label="Informações Bancárias / IBAN" hint="Coordenadas para processamento de salários">
                                    <ERPTextarea
                                        value={form.bankDetails}
                                        onChange={e => setForm({ ...form, bankDetails: e.target.value })}
                                        placeholder="AO06.0000.0000.0000..."
                                        className="font-mono min-h-[100px]"
                                    />
                                </FormField>
                            </div>
                        </div>

                    </div>

                    {/* Coluna Direita: Dados Detalhados */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">

                        {/* Identificação */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Identificação Civil" subtitle="Dados oficiais do colaborador" />
                            <div className="p-6 grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <FormField label="Nome Completo (Conforme Identidade)" required>
                                        <ERPInput
                                            value={form.name}
                                            onChange={e => setForm({ ...form, name: e.target.value })}
                                            placeholder="Nome completo do colaborador"
                                        />
                                    </FormField>
                                </div>
                                <FormField label="NIF (Número de Contribuinte)" required>
                                    <ERPInput value={form.nif} onChange={e => setForm({ ...form, nif: e.target.value })} placeholder="000000000" />
                                </FormField>
                                <FormField label="Nº Bilhete de Identidade" required>
                                    <ERPInput value={form.identityCardNumber} onChange={e => setForm({ ...form, identityCardNumber: e.target.value })} placeholder="BI0000000" />
                                </FormField>
                                <FormField label="Data de Nascimento" required>
                                    <ERPInput type="date" value={form.birthDate} onChange={e => setForm({ ...form, birthDate: e.target.value })} />
                                </FormField>
                                <FormField label="Gênero">
                                    <ERPSelect value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                                        <option value="MASCULINO">MASCULINO</option>
                                        <option value="FEMININO">FEMININO</option>
                                    </ERPSelect>
                                </FormField>
                                <FormField label="Estado Civil">
                                    <ERPSelect value={form.maritalStatus} onChange={e => setForm({ ...form, maritalStatus: e.target.value })}>
                                        <option value="SOLTEIRO">SOLTEIRO(A)</option>
                                        <option value="CASADO">CASADO(A)</option>
                                        <option value="DIVORCIADO">DIVORCIADO(A)</option>
                                        <option value="VIUVO">VIÚVO(A)</option>
                                    </ERPSelect>
                                </FormField>
                            </div>
                        </div>

                        {/* Contatos e Localização */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Endereço e Contatos" subtitle="Meios de comunicação e localização residencial" />
                            <div className="p-6 grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <FormField label="Morada Completa (Rua/Bairro/Nº)">
                                        <ERPInput value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Ex: Rua Direita, Bairro Tal, Casa nº 10" />
                                    </FormField>
                                </div>
                                <FormField label="Cidade / Município">
                                    <ERPInput value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Luanda" />
                                </FormField>
                                <FormField label="Província">
                                    <ERPSelect value={form.province} onChange={e => setForm({ ...form, province: e.target.value })}>
                                        {['Luanda', 'Bengo', 'Benguela', 'Bié', 'Cabinda', 'Cuando Cubango', 'Cuanza Norte', 'Cuanza Sul', 'Cunene', 'Huambo', 'Huíla', 'Lunda Norte', 'Lunda Sul', 'Malanje', 'Moxico', 'Namibe', 'Uíge', 'Zaire'].map(p => (
                                            <option key={p} value={p}>{p.toUpperCase()}</option>
                                        ))}
                                    </ERPSelect>
                                </FormField>
                                <FormField label="Telefone de Contato (Principal)" required>
                                    <ERPInput value={form.mobilePhone} onChange={e => setForm({ ...form, mobilePhone: e.target.value })} placeholder="+244" />
                                </FormField>
                                <FormField label="Email Pessoal / Corporativo">
                                    <ERPInput type="email" value={form.emailPersonal} onChange={e => setForm({ ...form, emailPersonal: e.target.value })} placeholder="exemplo@dominio.com" />
                                </FormField>
                                <div className="col-span-2">
                                    <FormField label="Observações e Notas Adicionais">
                                        <ERPTextarea
                                            value={form.notes}
                                            onChange={e => setForm({ ...form, notes: e.target.value })}
                                            placeholder="Informações relevantes sobre a contratação ou histórico..."
                                            className="min-h-[80px]"
                                        />
                                    </FormField>
                                </div>
                            </div>
                        </div>

                        {/* Arquivos e Anexos */}
                        <div className="bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Dossiê Digital" subtitle="Upload de documentos obrigatórios" />
                            <div className="p-6 grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex flex-col gap-2 p-4 border border-dashed border-slate-200 bg-slate-50">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                            <CreditCard size={14} /> Cópia do Bilhete (BI)
                                        </span>
                                        <input type="file" className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'idCard') }} accept=".pdf,.png,.jpg,.jpeg" />
                                        {form.idCardUrl && <span className="text-[9px] font-bold text-green-600 flex items-center gap-1"><Save size={10} /> Arquivo vinculado</span>}
                                    </div>

                                    <div className="flex flex-col gap-2 p-4 border border-dashed border-slate-200 bg-slate-50">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                            <Briefcase size={14} /> Curriculum Vitae (CV)
                                        </span>
                                        <input type="file" className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'cv') }} accept=".pdf,.doc,.docx" />
                                        {form.cvUrl && <span className="text-[9px] font-bold text-green-600 flex items-center gap-1"><Save size={10} /> Arquivo vinculado</span>}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex flex-col gap-2 p-4 border border-dashed border-slate-200 bg-slate-50 h-full justify-center items-center text-center">
                                        <Upload size={32} className="text-slate-200 mb-2" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Outros Certificados / Documentos</span>
                                        <input type="file" className="text-xs text-slate-500 mt-2" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0], 'document') }} accept=".pdf,.png,.jpg" />
                                        {form.documentUrl && <span className="text-[9px] font-bold text-green-600 flex items-center gap-1 mt-2"><Save size={10} /> Documento adicional anexado</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
