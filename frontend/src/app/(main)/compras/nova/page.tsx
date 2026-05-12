'use client';

import { useState, useEffect } from 'react';
import {
    ShoppingCart, Coffee, Plus, Trash2, Save,
    Check, AlertTriangle, Wallet
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ContextHeader, FormField, ERPInput } from '@/components/ui/ERPPageWrapper';

const fmtAOA = (v: number) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v);

const UNIT_TYPES = [
    { v: 'UNIT', l: 'Unid.' }, { v: 'PACK', l: 'Caixa' }, { v: 'PKG', l: 'Embalagem' },
    { v: 'BUNDLE', l: 'Fardo' }, { v: 'REAM', l: 'Resma' }, { v: 'JAR', l: 'Frasco' },
    { v: 'KIT', l: 'Kit' }, { v: 'KG', l: 'Kg' }, { v: 'LITER', l: 'Litro' }, { v: 'METRO', l: 'Metro' }
];

const EXPENSE_CATEGORIES = [
    { group: 'Operacional', items: ['Transporte', 'Alimentação', 'Limpeza'] },
    { group: 'Administrativo', items: ['Administrativo', 'Marketing', 'Financeiro'] },
    { group: 'Produção', items: ['Matéria-Prima', 'Consumíveis', 'Manutenção'] },
    { group: 'Outros', items: ['Outros'] },
];

const KEYWORD_MAP: Record<string, string> = {
    'taxi|azul|gasoleo|gasolina|transporte|viagem|motorista|bus|combustivel': 'Transporte',
    'comida|almoço|jantar|agua|sumo|pão|bolo|restaurante|lanche|refeição': 'Alimentação',
    'vassoura|omo|lixivia|papel|limpeza|detergente|sabonete': 'Limpeza',
    'conserto|lampada|fio|tecnico|manutenção|obra|reparação': 'Manutenção',
};

function guessCategory(desc: string): string {
    const low = desc.toLowerCase();
    for (const [pattern, cat] of Object.entries(KEYWORD_MAP)) {
        if (new RegExp(pattern).test(low)) return cat;
    }
    return 'Outros';
}

const emptyRow = () => ({
    id: Date.now() + Math.random(),
    description: '', type: 'UNIT', quantity: 1,
    packSize: 1, unitCost: 0, total: 0, category: 'Outros'
});

export default function NovaCompraPage() {
    const router = useRouter();
    const [mode, setMode] = useState<'MATERIAL' | 'EXPENSE'>('MATERIAL');
    const [deductFromDrawer, setDeductFromDrawer] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);
    const [supplierName, setSupplierName] = useState('');
    const [reference, setReference] = useState('');
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [updateStock, setUpdateStock] = useState(false);
    const [beneficiary, setBeneficiary] = useState('');
    const [rows, setRows] = useState<any[]>([emptyRow()]);
    const today = new Date().toISOString().split('T')[0];
    const isRetroactive = date !== today;

    useEffect(() => {
        fetch('/api/suppliers').then(r => r.json()).then(setSuppliers).catch(console.error);
    }, []);

    useEffect(() => {
        setRows([emptyRow()]);
    }, [mode]);

    const addRow = () => setRows(prev => [...prev, emptyRow()]);

    const removeRow = (idx: number) => {
        if (rows.length > 1) setRows(prev => prev.filter((_, i) => i !== idx));
    };

    const updateRow = (idx: number, field: string, value: any) => {
        setRows(prev => {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], [field]: value };
            const qty = parseFloat(updated[idx].quantity) || 0;
            const cost = parseFloat(updated[idx].unitCost) || 0;
            updated[idx].total = qty * cost;
            if (mode === 'EXPENSE' && field === 'description') {
                const guessed = guessCategory(value);
                if (guessed !== 'Outros' && updated[idx].category === 'Outros') {
                    updated[idx].category = guessed;
                }
            }
            return updated;
        });
    };

    const grandTotal = rows.reduce((acc, r) => acc + (r.total || 0), 0);
    const expenseTotal = rows.reduce((a, r) => a + (parseFloat(r.unitCost) || 0), 0);

    const handleSave = async () => {
        if (!rows.some(r => r.description.trim())) {
            toast.warning('Adicione pelo menos um item com descrição.');
            return;
        }
        setLoading(true);
        try {
            if (mode === 'MATERIAL') {
                const selectSupplier = suppliers.find(s => s.name.toLowerCase() === supplierName.toLowerCase());
                const payload = {
                    date, status: 'RECEIVED',
                    items: rows.map(item => {
                        let desc = item.description;
                        if (item.type === 'PACK') desc += ` (Cx ${item.packSize}un)`;
                        return { productId: null, description: desc, quantity: item.quantity, unitCost: item.unitCost, total: item.total };
                    }),
                    supplierId: selectSupplier?.id,
                    supplierName: supplierName || 'Fornecedor Diverso',
                    reference,
                    skipStockUpdate: !updateStock,
                    deductFromDrawer,
                };
                const res = await fetch('/api/purchases', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (res.ok) { toast.success('Compra registada com sucesso!'); router.push('/compras'); }
                else { const err = await res.json(); toast.error('Erro: ' + (err.error || 'Servidor indisponível')); }
            } else {
                const descriptions = rows.map(r => r.category !== 'Outros' ? `${r.description} (${r.category})` : r.description).join(', ');
                const payload = {
                    description: descriptions, amount: expenseTotal, date,
                    supplier: beneficiary || 'Despesa Interna',
                    category: rows[0].category || 'Despesas Gerais',
                    isPaid: true, deductFromDrawer,
                    paymentMethod: deductFromDrawer ? 'CASH' : 'OTHER'
                };
                const res = await fetch('/api/expenses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (res.ok) { toast.success('Despesa registada com sucesso!'); router.push('/despesas/historico'); }
                else { const err = await res.json(); toast.error('Erro: ' + (err.error || 'Servidor indisponível')); }
            }
        } catch { toast.error('Erro de conexão com o servidor.'); }
        finally { setLoading(false); }
    };

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5] overflow-auto">
            <ContextHeader
                icon={mode === 'MATERIAL' ? ShoppingCart : Coffee}
                title="Novo Lançamento"
                subtitle={mode === 'MATERIAL' ? 'Compras de Material — Aquisições, Fornecedores e Facturas' : 'Despesas Diárias — Transporte, Alimentação e Diversos'}
                breadcrumb={['Sistema', 'Compras', 'Novo Lançamento']}
            />

            {/* Mode Selector */}
            <div className="grid grid-cols-2 border-b border-[#C8D1D9] shrink-0">
                {([
                    { id: 'MATERIAL', icon: ShoppingCart, label: 'Compra de Material', sub: 'Estoque, Fornecedores, Facturas' },
                    { id: 'EXPENSE', icon: Coffee, label: 'Despesa Diária', sub: 'Transporte, Alimentação, Outros' },
                ] as const).map(opt => (
                    <button
                        key={opt.id}
                        onClick={() => setMode(opt.id)}
                        className={`flex items-center gap-3 px-5 py-3 border-b-2 transition-colors text-left ${mode === opt.id
                            ? 'border-[#003366] bg-white'
                            : 'border-transparent bg-[#f0f2f5] hover:bg-white/60'
                            }`}
                    >
                        <div className={`p-2 border ${mode === opt.id ? 'bg-[#003366] text-white border-[#003366]' : 'bg-white text-slate-400 border-[#C8D1D9]'}`}>
                            <opt.icon size={15} />
                        </div>
                        <div className="flex flex-col">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${mode === opt.id ? 'text-[#003366]' : 'text-slate-500'}`}>{opt.label}</span>
                            <span className="text-[9px] text-slate-400 font-medium">{opt.sub}</span>
                        </div>
                        {mode === opt.id && (
                            <div className="ml-auto p-0.5 bg-[#003366] text-white"><Check size={11} strokeWidth={3} /></div>
                        )}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-4">

                {/* Header Fields */}
                <div className="bg-white border border-[#C8D1D9]">
                    <div className="px-4 py-2 border-b border-[#C8D1D9] bg-[#f7f9fb]">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                            {mode === 'MATERIAL' ? 'Dados da Aquisição' : 'Dados da Despesa'}
                        </span>
                    </div>
                    <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                        {mode === 'MATERIAL' ? (
                            <>
                                <FormField label="Fornecedor" className="col-span-2">
                                    <ERPInput
                                        list="supplier-options"
                                        placeholder="Nome do Fornecedor..."
                                        value={supplierName}
                                        onChange={e => setSupplierName(e.target.value)}
                                    />
                                    <datalist id="supplier-options">
                                        {suppliers.map(s => <option key={s.id} value={s.name} />)}
                                    </datalist>
                                </FormField>
                                <FormField label="Referência / Factura">
                                    <ERPInput value={reference} onChange={e => setReference(e.target.value)} placeholder="Nº Factura..." className="font-mono" />
                                </FormField>
                            </>
                        ) : (
                            <FormField label="Beneficiário / Responsável" className="col-span-2">
                                <ERPInput placeholder="Ex: Motorista João, Padaria..." value={beneficiary} onChange={e => setBeneficiary(e.target.value)} />
                            </FormField>
                        )}

                        <FormField label="Data do Lançamento">
                            <ERPInput type="date" value={date} onChange={e => setDate(e.target.value)} />
                        </FormField>

                        <FormField label="Origem do Pagamento">
                            <button
                                type="button"
                                onClick={() => setDeductFromDrawer(v => !v)}
                                className={`w-full h-8 flex items-center gap-2 px-3 text-[9px] font-black uppercase tracking-widest border transition-colors ${deductFromDrawer
                                    ? 'bg-emerald-700 border-emerald-700 text-white'
                                    : 'bg-white border-[#C8D1D9] text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                <Wallet size={11} />
                                {deductFromDrawer ? 'Débito no Caixa Físico' : 'Conta / Origem Externa'}
                            </button>
                        </FormField>
                    </div>

                    {isRetroactive && (
                        <div className="mx-4 mb-3 flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200">
                            <AlertTriangle size={12} className="text-amber-600 shrink-0" />
                            <span className="text-[9px] font-black text-amber-700 uppercase tracking-wide">Atenção: Data retroactiva — Lançamento registado no histórico</span>
                        </div>
                    )}
                </div>

                {/* Line Items Table */}
                <div className="bg-white border border-[#C8D1D9]">
                    <div className="px-4 py-2 border-b border-[#C8D1D9] bg-[#f7f9fb] flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                            {mode === 'MATERIAL' ? 'Itens Adquiridos' : 'Itens da Despesa'}
                        </span>
                        <span className="text-[9px] font-black text-slate-400">{rows.length} linha(s)</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-[#C8D1D9] bg-[#f0f2f5]">
                                    <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest">Descrição</th>
                                    {mode === 'MATERIAL' && <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-28">Tipo</th>}
                                    {mode === 'EXPENSE' && <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-36">Categoria</th>}
                                    {mode === 'MATERIAL' && <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-20 text-center">Qtd</th>}
                                    <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-36 text-right">
                                        {mode === 'MATERIAL' ? 'Custo Unitário' : 'Valor (AOA)'}
                                    </th>
                                    {mode === 'MATERIAL' && <th className="px-3 py-2 text-[8px] font-black text-slate-500 uppercase tracking-widest w-36 text-right">Total</th>}
                                    <th className="w-10" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e8ecf0]">
                                {rows.map((row, idx) => (
                                    <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-3 py-2">
                                            <input
                                                type="text"
                                                placeholder={mode === 'MATERIAL' ? 'Nome do produto...' : 'Descrição da despesa...'}
                                                value={row.description}
                                                onChange={e => updateRow(idx, 'description', e.target.value)}
                                                className="w-full bg-transparent text-[11px] text-slate-800 font-medium placeholder:text-slate-300 border-b border-dashed border-[#C8D1D9] focus:outline-none focus:border-[#003366] py-0.5"
                                            />
                                        </td>

                                        {mode === 'EXPENSE' && (
                                            <td className="px-3 py-2">
                                                <select
                                                    value={row.category}
                                                    onChange={e => updateRow(idx, 'category', e.target.value)}
                                                    className="w-full border border-[#C8D1D9] bg-white text-[10px] font-black text-slate-700 px-2 h-7 focus:outline-none focus:border-[#003366] rounded-none appearance-none"
                                                >
                                                    {EXPENSE_CATEGORIES.map(grp => (
                                                        <optgroup key={grp.group} label={grp.group}>
                                                            {grp.items.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                                        </optgroup>
                                                    ))}
                                                </select>
                                            </td>
                                        )}

                                        {mode === 'MATERIAL' && (
                                            <>
                                                <td className="px-3 py-2">
                                                    <select
                                                        value={row.type}
                                                        onChange={e => updateRow(idx, 'type', e.target.value)}
                                                        className="w-full border border-[#C8D1D9] bg-white text-[10px] font-black text-slate-700 px-2 h-7 focus:outline-none focus:border-[#003366] rounded-none appearance-none"
                                                    >
                                                        {UNIT_TYPES.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="number"
                                                        value={row.quantity}
                                                        onChange={e => updateRow(idx, 'quantity', e.target.value)}
                                                        className="w-full text-center border border-[#C8D1D9] text-[11px] font-black text-slate-800 h-7 px-2 focus:outline-none focus:border-[#003366]"
                                                    />
                                                </td>
                                            </>
                                        )}

                                        <td className="px-3 py-2">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={row.unitCost}
                                                onChange={e => updateRow(idx, 'unitCost', e.target.value)}
                                                className="w-full text-right border border-[#C8D1D9] text-[11px] font-black text-slate-800 h-7 px-2 font-mono focus:outline-none focus:border-[#003366]"
                                            />
                                        </td>

                                        {mode === 'MATERIAL' && (
                                            <td className="px-3 py-2 text-right">
                                                <span className="text-[11px] font-black text-slate-800 font-mono">{fmtAOA(row.total)}</span>
                                            </td>
                                        )}

                                        <td className="px-2 text-center">
                                            <button
                                                onClick={() => removeRow(idx)}
                                                disabled={rows.length <= 1}
                                                className="p-1 text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-30 border border-transparent hover:border-red-200"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-3 border-t border-[#C8D1D9] flex items-center justify-between">
                        <button
                            onClick={addRow}
                            className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-[#003366] hover:text-[#00264d] transition-colors"
                        >
                            <Plus size={12} strokeWidth={3} /> Adicionar Linha
                        </button>

                        {mode === 'MATERIAL' && (
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={updateStock} onChange={e => setUpdateStock(e.target.checked)}
                                    className="w-3 h-3 accent-[#003366]" />
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Vincular ao Estoque</span>
                            </label>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-white border border-[#C8D1D9] flex items-center justify-between px-5 py-3">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total do Lançamento</span>
                        <span className={`text-2xl font-black font-mono ${mode === 'MATERIAL' ? 'text-[#003366]' : 'text-amber-700'}`}>
                            {fmtAOA(mode === 'MATERIAL' ? grandTotal : expenseTotal)}
                        </span>
                        {deductFromDrawer && (
                            <span className="text-[8px] font-black text-emerald-700 flex items-center gap-1 mt-0.5">
                                <Wallet size={9} /> A ser descontado do caixa físico
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Link href="/compras">
                            <button className="px-5 py-2 text-[9px] font-black uppercase tracking-widest border border-[#C8D1D9] text-slate-600 hover:bg-slate-50 transition-colors">
                                Cancelar
                            </button>
                        </Link>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className={`flex items-center gap-2 px-6 py-2 text-[9px] font-black uppercase tracking-widest text-white transition-colors disabled:opacity-50 ${mode === 'MATERIAL' ? 'bg-[#003366] hover:bg-[#00264d]' : 'bg-amber-600 hover:bg-amber-700'}`}
                        >
                            <Save size={12} />
                            {loading ? 'A guardar...' : 'Registar Lançamento'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
