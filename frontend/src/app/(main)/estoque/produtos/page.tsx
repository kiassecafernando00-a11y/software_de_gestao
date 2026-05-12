'use client';

import { useState, useEffect } from 'react';
import {
    Package, Wrench, History, Plus, Pencil, Trash2, X,
    ArrowUp, ArrowDown, RefreshCw, CheckCircle, AlertTriangle, ShoppingBag
} from 'lucide-react';
import { toast } from 'sonner';
import {
    ContextHeader, FilterBar, ActionButton, FormField, ERPInput,
    ERPTable, KPIItem, StatusBadge, SectionHeader, ERPSelect, ERPTextarea
} from '@/components/ui/ERPPageWrapper';

const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(n);

type Tab = 'PRODUCTS' | 'SERVICES' | 'HISTORY';

export default function EstoqueProdutosPage() {
    const [tab, setTab] = useState<Tab>('PRODUCTS');
    const [products, setProducts] = useState<any[]>([]);
    const [services, setServices] = useState<any[]>([]);
    const [movements, setMovements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Form control
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Adjust modal
    const [showAdjust, setShowAdjust] = useState(false);
    const [adjustForm, setAdjustForm] = useState({ productId: '', type: 'ENTRY', quantity: '1', reason: '' });

    const emptyProduct = {
        name: '', code: '', description: '', price: '', costPrice: '',
        stock: '', minStock: '5', category: 'Geral', barcode: '',
        taxRate: '', taxExemptionCode: ''
    };
    const emptyService = {
        name: '', code: '', description: '', price: '', costPrice: '',
        category: 'Serviço', taxRate: '', taxExemptionCode: ''
    };
    const [productForm, setProductForm] = useState(emptyProduct);
    const [serviceForm, setServiceForm] = useState(emptyService);

    useEffect(() => { fetchData(); }, []);
    useEffect(() => { if (tab === 'HISTORY') fetchHistory(); }, [tab]);

    async function fetchData() {
        setLoading(true);
        try {
            const [rP, rS] = await Promise.all([fetch('/api/products'), fetch('/api/services')]);
            if (rP.ok) setProducts(await rP.json());
            if (rS.ok) setServices(await rS.json());
        } catch { toast.error('Erro ao carregar dados do inventário'); }
        finally { setLoading(false); }
    }

    async function fetchHistory() {
        const res = await fetch('/api/stock/movements');
        if (res.ok) setMovements(await res.json());
    }

    function openEdit(item: any) {
        setEditingId(item.id);
        if (tab === 'PRODUCTS') {
            setProductForm({
                name: item.name, code: item.code || '', description: item.description || '',
                price: item.price.toString(), costPrice: item.costPrice?.toString() || '',
                stock: item.stock.toString(), minStock: item.minStock.toString(),
                category: item.category || 'Geral', barcode: item.barcode || '',
                taxRate: item.taxRate?.toString() || '', taxExemptionCode: item.taxExemptionCode || ''
            });
        } else {
            setServiceForm({
                name: item.name, code: item.code || '', description: item.description || '',
                price: item.price.toString(), costPrice: item.costPrice?.toString() || '',
                category: item.category || 'Serviço',
                taxRate: item.taxRate?.toString() || '', taxExemptionCode: item.taxExemptionCode || ''
            });
        }
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false); setEditingId(null);
        setProductForm(emptyProduct); setServiceForm(emptyService);
    }

    async function handleDelete(id: string) {
        if (!window.confirm('Apagar este item? Esta acção não pode ser desfeita.')) return;
        const endpoint = tab === 'PRODUCTS' ? `/api/products/${id}` : `/api/services/${id}`;
        const res = await fetch(endpoint, { method: 'DELETE' });
        if (res.ok) { fetchData(); toast.success('Item removido'); }
        else toast.error('Erro ao remover. O item pode estar em uso.');
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const isProduct = tab === 'PRODUCTS';
            const method = editingId ? 'PUT' : 'POST';
            const url = editingId
                ? `/${isProduct ? 'api/products' : 'api/services'}/${editingId}`
                : `/${isProduct ? 'api/products' : 'api/services'}`;
            const body = isProduct ? productForm : serviceForm;
            const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            if (res.ok) {
                closeForm(); fetchData();
                toast.success(editingId ? 'Item actualizado!' : 'Item registado!');
            } else { const d = await res.json(); toast.error(d.error || 'Erro ao guardar'); }
        } finally { setSubmitting(false); }
    }

    async function handleAdjust(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/stock/adjust', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...adjustForm, quantity: parseInt(adjustForm.quantity) })
            });
            if (res.ok) {
                setShowAdjust(false);
                setAdjustForm({ productId: '', type: 'ENTRY', quantity: '1', reason: '' });
                fetchData(); if (tab === 'HISTORY') fetchHistory();
                toast.success('Stock ajustado com sucesso!');
            } else { const d = await res.json(); toast.error(d.error || 'Falha no ajuste'); }
        } finally { setSubmitting(false); }
    }

    // ─── Columns ───────────────────────────────────────────────────────────
    const productCols = [
        {
            key: 'code', header: 'REF', width: '100px',
            render: (v: any) => <span className="font-mono text-[9px] font-black text-[#003366]">{v || 'S/REF'}</span>
        },
        {
            key: 'name', header: 'Artigo',
            render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{row.name}</span>
                    {row.description && <span className="text-[9px] text-slate-400 italic truncate max-w-xs">{row.description}</span>}
                </div>
            )
        },
        {
            key: 'category', header: 'Categoria', width: '120px',
            render: (v: any) => <span className="text-[9px] font-black text-slate-500 border border-[#C8D1D9] px-2 py-0.5">{v}</span>
        },
        {
            key: 'price', header: 'P. Venda', width: '130px', align: 'right' as const,
            render: (v: any) => <span className="font-mono text-xs font-black text-slate-800">{fmtCurrency(v)}</span>
        },
        {
            key: 'stock', header: 'Stock', width: '90px', align: 'center' as const,
            render: (v: any, row: any) => (
                <div className="flex flex-col items-center">
                    <span className={`text-sm font-black font-mono ${v <= row.minStock ? 'text-amber-600' : 'text-slate-800'}`}>{v}</span>
                    <span className="text-[7px] text-slate-400 uppercase tracking-widest">UN</span>
                </div>
            )
        },
        {
            key: '_status', header: 'ESTADO', width: '110px', align: 'center' as const,
            render: (_: any, row: any) => row.stock <= row.minStock ? (
                <StatusBadge status="warning" label="STK_CRÍTICO" />
            ) : (
                <StatusBadge status="success" label="STK_OK" />
            )
        },
        {
            key: '_actions', header: '', width: '80px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1">
                    <button onClick={() => openEdit(row)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors" title="Editar"><Pencil size={13} /></button>
                    <button onClick={() => handleDelete(row.id)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors" title="Apagar"><Trash2 size={13} /></button>
                </div>
            )
        },
    ];

    const serviceCols = [
        {
            key: 'code', header: 'REF', width: '100px',
            render: (v: any) => <span className="font-mono text-[9px] font-black text-[#003366]">{v || 'S/REF'}</span>
        },
        {
            key: 'name', header: 'Serviço',
            render: (_: any, row: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{row.name}</span>
                    {row.description && <span className="text-[9px] text-slate-400 italic truncate max-w-xs">{row.description}</span>}
                </div>
            )
        },
        {
            key: 'category', header: 'Categoria', width: '120px',
            render: (v: any) => <span className="text-[9px] font-black text-slate-500 border border-[#C8D1D9] px-2 py-0.5">{v}</span>
        },
        {
            key: 'price', header: 'P. Venda', width: '130px', align: 'right' as const,
            render: (v: any) => <span className="font-mono text-xs font-black text-slate-800">{fmtCurrency(v)}</span>
        },
        {
            key: '_status', header: 'ESTADO', width: '100px', align: 'center' as const,
            render: () => <StatusBadge status="info" label="ACTIVO" />
        },
        {
            key: '_actions', header: '', width: '80px', align: 'center' as const,
            render: (_: any, row: any) => (
                <div className="flex items-center justify-center gap-1">
                    <button onClick={() => openEdit(row)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors" title="Editar"><Pencil size={13} /></button>
                    <button onClick={() => handleDelete(row.id)} className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors" title="Apagar"><Trash2 size={13} /></button>
                </div>
            )
        },
    ];

    const historyCols = [
        {
            key: 'createdAt', header: 'Data/Hora',
            render: (v: any) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{new Date(v).toLocaleDateString('pt-AO')}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(v).toLocaleTimeString('pt-AO')}</span>
                </div>
            )
        },
        {
            key: 'product', header: 'Artigo',
            render: (v: any) => (
                <div className="flex items-center gap-2">
                    <ShoppingBag size={12} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-800">{v?.name || 'Artigo Removido'}</span>
                </div>
            )
        },
        {
            key: 'type', header: 'Natureza', width: '120px',
            render: (v: any) => (
                <StatusBadge
                    status={v === 'ENTRY' ? 'success' : 'error'}
                    label={v === 'ENTRY' ? 'ENTRADA' : 'SAÍDA'}
                />
            )
        },
        {
            key: 'quantity', header: 'Qtd', width: '80px', align: 'center' as const,
            render: (v: any, row: any) => (
                <span className={`text-sm font-black font-mono ${row.type === 'ENTRY' ? 'text-emerald-700' : 'text-red-600'}`}>
                    {row.type === 'ENTRY' ? '+' : '-'}{v}
                </span>
            )
        },
        {
            key: 'reason', header: 'Justificativa',
            render: (v: any) => <span className="text-[9px] text-slate-500 italic">{v || 'Sem nota explicativa'}</span>
        },
    ];

    // ─── Filter ────────────────────────────────────────────────────────────
    const getFilteredData = () => {
        const s = search.toLowerCase();
        if (tab === 'PRODUCTS') return products.filter(p => !s || p.name?.toLowerCase().includes(s) || p.code?.toLowerCase().includes(s) || p.category?.toLowerCase().includes(s));
        if (tab === 'SERVICES') return services.filter(p => !s || p.name?.toLowerCase().includes(s) || p.code?.toLowerCase().includes(s));
        return movements.filter(m => !s || m.product?.name?.toLowerCase().includes(s) || m.reason?.toLowerCase().includes(s));
    };
    const filteredData = getFilteredData();

    const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

    const tabs = [
        { id: 'PRODUCTS' as Tab, label: 'Produtos', icon: Package },
        { id: 'SERVICES' as Tab, label: 'Serviços', icon: Wrench },
        { id: 'HISTORY' as Tab, label: 'Movimentos', icon: History },
    ];

    return (
        <div className="flex flex-col h-full bg-[#f0f2f5]">
            <ContextHeader
                icon={Package}
                title="Artigos & Catálogo"
                subtitle="Gestão de Inventário — Produtos, Serviços e Movimentos de Stock"
                breadcrumb={['Sistema', 'Estoque', 'Catálogo']}
                onRefresh={() => { fetchData(); if (tab === 'HISTORY') fetchHistory(); }}
                loading={loading}
            />

            {/* KPI strip */}
            <div className="flex divide-x divide-[#C8D1D9] border-b border-[#C8D1D9] bg-white shrink-0 overflow-x-auto">
                <KPIItem label="PRODUTOS_CATÁLOGO" value={products.length} subLabel="Skus Activos" highlight />
                <KPIItem label="SERVIÇOS_CATÁLOGO" value={services.length} subLabel="Fichas Activas" />
                <KPIItem
                    label="ALERTA_RUPTURA"
                    value={lowStockCount}
                    subLabel="Itens sob Stock Mínimo"
                    trend={lowStockCount > 0 ? 'down' : 'up'}
                    trendValue={lowStockCount > 0 ? 'FIX_REQUIRED' : 'ALL_OK'}
                />
                <KPIItem label="TOTAL_MOVIMENTOS" value={movements.length} subLabel="Log de Auditoria" />
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-0 border-b border-[#C8D1D9] bg-white shrink-0 px-4">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => { setTab(t.id); setShowForm(false); }}
                        className={`flex items-center gap-1.5 px-5 py-2.5 text-[9px] font-black uppercase tracking-widest border-b-2 transition-colors ${tab === t.id
                            ? 'border-[#003366] text-[#003366]'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        <t.icon size={11} /> {t.label}
                    </button>
                ))}
            </div>

            <FilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder={`Pesquisar em ${tab === 'PRODUCTS' ? 'produtos' : tab === 'SERVICES' ? 'serviços' : 'movimentos'}...`}
                totalRecords={filteredData.length}
            >
                {tab !== 'HISTORY' && (
                    <>
                        <ActionButton icon={RefreshCw} label="Ajuste de Stock" onClick={() => setShowAdjust(true)} />
                        <ActionButton icon={Plus} label={`Novo ${tab === 'PRODUCTS' ? 'Produto' : 'Serviço'}`} variant="primary"
                            onClick={() => { setProductForm(emptyProduct); setServiceForm(emptyService); setEditingId(null); setShowForm(true); }} />
                    </>
                )}
            </FilterBar>

            <div className="flex-1 overflow-hidden p-3 bg-[#f8fafc]">
                <div className="h-full bg-white border border-[#C8D1D9] shadow-sm overflow-hidden flex flex-col">
                    <ERPTable
                        headers={(tab === 'PRODUCTS' ? productCols : tab === 'SERVICES' ? serviceCols : historyCols).map(c => c.header)}
                        loading={loading}
                    >
                        {filteredData.map((row, i) => (
                            <tr key={row.id || i} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                {(tab === 'PRODUCTS' ? productCols : tab === 'SERVICES' ? serviceCols : historyCols).map((col, j) => (
                                    <td
                                        key={j}
                                        className={`px-3 py-2 border-r border-slate-100 text-[10px] ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                                        style={{ width: col.width }}
                                    >
                                        {col.render ? col.render(row[col.key], row) : (row[col.key] || '—')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {!loading && filteredData.length === 0 && (
                            <tr>
                                <td colSpan={10} className="py-20 text-center text-slate-400 text-[10px] font-black uppercase">
                                    Nenhum registo encontrado na base de dados
                                </td>
                            </tr>
                        )}
                    </ERPTable>
                </div>
            </div>

            {/* ─── Modal: Product / Service Form ─── */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-[#003366]">
                            <div className="flex items-center gap-2">
                                {tab === 'PRODUCTS' ? <Package size={14} className="text-white" /> : <Wrench size={14} className="text-white" />}
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">
                                    {editingId ? 'Editar' : 'Novo'} {tab === 'PRODUCTS' ? 'Produto' : 'Serviço'}
                                </span>
                            </div>
                            <button onClick={closeForm} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            {tab === 'PRODUCTS' ? (
                                <>
                                    <SectionHeader title="DADOS_TÉCNICOS_ARTIGO" icon={Database} />
                                    <div className="grid grid-cols-6 gap-4">
                                        <FormField label="Designação Oficial *" fullWidth>
                                            <ERPInput required placeholder="Ex: Cimento Portland 50KG" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
                                        </FormField>
                                        <div className="col-span-3">
                                            <FormField label="Código / SKU">
                                                <ERPInput placeholder="AUTO_GEN" mono className="uppercase" value={productForm.code} onChange={e => setProductForm({ ...productForm, code: e.target.value.toUpperCase() })} />
                                            </FormField>
                                        </div>
                                        <div className="col-span-3">
                                            <FormField label="Categoria Operacional">
                                                <ERPSelect value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
                                                    <option value="Geral">Geral</option>
                                                    <option value="Construção">Construção</option>
                                                    <option value="Mobiliário">Mobiliário</option>
                                                    <option value="Outros">Outros</option>
                                                </ERPSelect>
                                            </FormField>
                                        </div>

                                        <SectionHeader title="CONTROLO_FINANCEIRO_IVA" icon={RefreshCw} />
                                        <div className="col-span-3">
                                            <FormField label="Preço de Venda (AOA) *">
                                                <ERPInput required type="number" step="0.01" placeholder="0.00" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} />
                                            </FormField>
                                        </div>
                                        <div className="col-span-3">
                                            <FormField label="Preço de Custo (Médio)">
                                                <ERPInput type="number" step="0.01" placeholder="0.00" value={productForm.costPrice} onChange={e => setProductForm({ ...productForm, costPrice: e.target.value })} />
                                            </FormField>
                                        </div>
                                        <div className="col-span-3">
                                            <FormField label="Taxa de IVA (%)">
                                                <ERPSelect value={productForm.taxRate} onChange={e => setProductForm({ ...productForm, taxRate: e.target.value })}>
                                                    <option value="14">14% (Geral)</option>
                                                    <option value="7">7% (Reduzida)</option>
                                                    <option value="2">2% (SRE)</option>
                                                    <option value="0">0% (Isento)</option>
                                                </ERPSelect>
                                            </FormField>
                                        </div>
                                        <div className="col-span-3">
                                            <FormField label="Código Isenção (AGT)">
                                                <ERPInput placeholder="Ex: M40" value={productForm.taxExemptionCode} onChange={e => setProductForm({ ...productForm, taxExemptionCode: e.target.value })} />
                                            </FormField>
                                        </div>

                                        <SectionHeader title="GESTÃO_DE_INVENTÁRIO" icon={Package} />
                                        <div className="col-span-3">
                                            <FormField label="Stock Actual (UN)">
                                                <ERPInput required type="number" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} className="font-black text-[#003366]" />
                                            </FormField>
                                        </div>
                                        <div className="col-span-3">
                                            <FormField label="Aviso de Stock Mínimo">
                                                <ERPInput type="number" value={productForm.minStock} onChange={e => setProductForm({ ...productForm, minStock: e.target.value })} />
                                            </FormField>
                                        </div>
                                    </div>
                                    <FormField label="Notas Internas / Descrição Técnica">
                                        <ERPTextarea rows={2} placeholder="..." value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} />
                                    </FormField>
                                </>
                            ) : (
                                <>
                                    <SectionHeader title="FICHA_DE_SERVIÇO" icon={Wrench} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField label="Designação do Serviço *" fullWidth>
                                            <ERPInput required placeholder="Ex: Manutenção Técnica" value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} />
                                        </FormField>
                                        <FormField label="Código de Serviço">
                                            <ERPInput placeholder="Ex: SERV-99" mono value={serviceForm.code} onChange={e => setServiceForm({ ...serviceForm, code: e.target.value.toUpperCase() })} />
                                        </FormField>
                                        <FormField label="Categoria">
                                            <ERPInput placeholder="Serviço" value={serviceForm.category} onChange={e => setServiceForm({ ...serviceForm, category: e.target.value })} />
                                        </FormField>
                                        <FormField label="Preço de Venda (AOA) *">
                                            <ERPInput required type="number" step="0.01" placeholder="0.00" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })} />
                                        </FormField>
                                        <FormField label="Taxa de IVA (%)">
                                            <ERPSelect value={serviceForm.taxRate} onChange={e => setServiceForm({ ...serviceForm, taxRate: e.target.value })}>
                                                <option value="14">14%</option>
                                                <option value="0">0%</option>
                                            </ERPSelect>
                                        </FormField>
                                    </div>
                                    <FormField label="Âmbito do Serviço">
                                        <ERPTextarea rows={3} placeholder="..." value={serviceForm.description} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} />
                                    </FormField>
                                </>
                            )}
                            <div className="flex justify-end gap-2 pt-4 border-t border-[#C8D1D9]">
                                <ActionButton label="Cancelar" onClick={closeForm} />
                                <ActionButton
                                    label={editingId ? 'ACTUALIZAR_DADOS' : 'REGISTAR_ARTIGO'}
                                    variant="primary"
                                    disabled={submitting}
                                    onClick={() => (document.getElementById('submit-btn') as any)?.click()}
                                />
                                {/* Workaround to use ActionButton but keep it inside form */}
                                <button type="submit" className="hidden" id="submit-btn" />
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─── Modal: Adjust Stock ─── */}
            {showAdjust && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white border border-[#C8D1D9] w-full max-w-lg shadow-2xl">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-[#C8D1D9] bg-amber-600">
                            <div className="flex items-center gap-2">
                                <RefreshCw size={14} className="text-white" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Ajuste Manual de Stock</span>
                            </div>
                            <button onClick={() => setShowAdjust(false)} className="text-white/70 hover:text-white"><X size={17} /></button>
                        </div>
                        <form onSubmit={handleAdjust} className="p-5 space-y-4">
                            <FormField label="Produto a Ajustar *">
                                <select required value={adjustForm.productId} onChange={e => setAdjustForm({ ...adjustForm, productId: e.target.value })}
                                    className="w-full border border-[#C8D1D9] bg-white text-slate-800 px-3 h-8 text-[11px] focus:outline-none focus:border-[#003366] rounded-none appearance-none">
                                    <option value="">Seleccionar produto...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                                </select>
                            </FormField>

                            <FormField label="Natureza do Ajuste">
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { v: 'ENTRY', label: 'Entrada (+)', cls: 'bg-emerald-700 text-white' },
                                        { v: 'EXIT', label: 'Saída (-)', cls: 'bg-red-600 text-white' }
                                    ].map(opt => (
                                        <button key={opt.v} type="button"
                                            onClick={() => setAdjustForm({ ...adjustForm, type: opt.v })}
                                            className={`py-2 text-[9px] font-black uppercase tracking-widest border transition-colors ${adjustForm.type === opt.v
                                                ? opt.cls + ' border-transparent'
                                                : 'border-[#C8D1D9] text-slate-500 hover:bg-slate-50'
                                                }`}>
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </FormField>

                            <FormField label="Quantidade *">
                                <ERPInput type="number" min="1" required value={adjustForm.quantity}
                                    onChange={e => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
                                    className="text-center text-lg font-black" />
                            </FormField>

                            <FormField label="Justificativa Operacional *">
                                <ERPInput required placeholder="Ex: Inventário periódico, quebra, devolução..." value={adjustForm.reason}
                                    onChange={e => setAdjustForm({ ...adjustForm, reason: e.target.value })} />
                            </FormField>

                            <div className="flex justify-end gap-2 pt-4 border-t border-[#C8D1D9]">
                                <ActionButton label="CANCELAR" onClick={() => setShowAdjust(false)} />
                                <ActionButton
                                    label={submitting ? 'A_PROCESSAR...' : 'CONFIRMAR_AJUSTE'}
                                    variant="primary"
                                    disabled={submitting}
                                    onClick={() => (document.getElementById('adjust-submit') as any)?.click()}
                                />
                                <button type="submit" id="adjust-submit" className="hidden" />
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
