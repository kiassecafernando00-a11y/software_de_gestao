'use client';

import { useState, useEffect } from 'react';
import {
    Truck, Plus, Search, RefreshCw, FileText,
    MapPin, User, Car, Calendar, CheckCircle, XCircle, Clock,
    ChevronDown, ChevronUp, Shield
} from 'lucide-react';
import { toast } from 'sonner';

interface Warehouse { id: string; name: string; code: string; }
interface Guide {
    id: string;
    guideNo: string | null;
    type: string;
    status: string;
    date: string;
    hash: string | null;
    hashControl: string | null;
    driverName: string | null;
    driverNif: string | null;
    vehiclePlate: string | null;
    notes: string | null;
    originWarehouse: Warehouse | null;
    destinationWarehouse: Warehouse | null;
    invoice: { id: number; invoiceNo: string | null; client: { name: string } | null } | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; icon: any }> = {
    ISSUED: { label: 'Emitida', color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)', icon: CheckCircle },
    DRAFT: { label: 'Rascunho', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', icon: Clock },
    CANCELLED: { label: 'Anulada', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)', icon: XCircle },
};

export default function GuiasTransportePage() {
    const [guides, setGuides] = useState<Guide[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [expanded, setExpanded] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        type: 'GT',
        originWarehouseId: '',
        destinationWarehouseId: '',
        driverName: '',
        driverNif: '',
        vehiclePlate: '',
        notes: '',
        invoiceId: ''
    });

    useEffect(() => { fetchData(); fetchWarehouses(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/stock/guides');
            const data = await res.json();
            setGuides(Array.isArray(data) ? data : []);
        } catch { toast.error('Erro ao carregar guias'); }
        finally { setLoading(false); }
    };

    const fetchWarehouses = async () => {
        try {
            const res = await fetch('/api/warehouses');
            const data = await res.json();
            setWarehouses(Array.isArray(data) ? data : []);
        } catch { }
    };

    const emitGuide = async () => {
        if (!form.vehiclePlate || !form.driverName) {
            return toast.error('Motorista e matrícula são obrigatórios.');
        }
        setSaving(true);
        try {
            const res = await fetch('/api/stock/guides', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    invoiceId: form.invoiceId ? parseInt(form.invoiceId) : null
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Erro ao emitir guia');
            }
            toast.success('Guia de Transporte emitida com assinatura AGT!');
            setShowForm(false);
            setForm({ type: 'GT', originWarehouseId: '', destinationWarehouseId: '', driverName: '', driverNif: '', vehiclePlate: '', notes: '', invoiceId: '' });
            fetchData();
        } catch (e: any) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const filtered = guides.filter(g =>
        (g.guideNo || '').toLowerCase().includes(search.toLowerCase()) ||
        (g.vehiclePlate || '').toLowerCase().includes(search.toLowerCase()) ||
        (g.driverName || '').toLowerCase().includes(search.toLowerCase())
    );

    const issuedCount = guides.filter(g => g.status === 'ISSUED').length;

    return (
        <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at 10% 10%, #1e293b 0%, #0f172a 100%)', padding: '2rem 3rem', color: 'white', fontFamily: 'system-ui, -apple-system, sans-serif' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-2px', background: 'linear-gradient(to right, #fff 40%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(59,130,246,0.15)' }}>
                            <Truck size={26} color="#3b82f6" />
                        </div>
                        Guias de Transporte
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.4rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 8px #3b82f6', display: 'inline-block' }} />
                        Emissão e registo de Guias de Transporte (GT) — Conformidade AGT
                    </p>
                </div>
                <button onClick={() => setShowForm(!showForm)} style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: 'white', border: 'none', padding: '0.8rem 1.6rem', borderRadius: '14px', fontWeight: '800', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.5px', boxShadow: '0 10px 25px -10px rgba(59,130,246,0.6)' }}>
                    <Plus size={16} /> Emitir Guia
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                    { label: 'Total Emitidas', value: issuedCount, color: '#10b981', icon: CheckCircle },
                    { label: 'Total de Guias', value: guides.length, color: '#3b82f6', icon: Truck },
                    { label: 'Conformidade', value: 'AGT', color: '#f59e0b', icon: Shield },
                ].map(s => (
                    <div key={s.label} style={{ background: 'rgba(30,41,59,0.4)', backdropFilter: 'blur(20px)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', padding: '1.2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `rgba(${s.color === '#10b981' ? '16,185,129' : s.color === '#3b82f6' ? '59,130,246' : '245,158,11'},0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <s.icon size={20} color={s.color} />
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.6rem', color: '#475569', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</p>
                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900', color: s.color, letterSpacing: '-1px' }}>{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Emit Form */}
            {showForm && (
                <div style={{ background: 'rgba(30,41,59,0.5)', backdropFilter: 'blur(20px)', borderRadius: '24px', border: '1px solid rgba(59,130,246,0.2)', padding: '2rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0, fontWeight: '900', fontSize: '1rem', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Nova Guia de Transporte
                        </h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {['GT', 'GD'].map(t => (
                                <button key={t} onClick={() => setForm({ ...form, type: t })} style={{ background: form.type === t ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.03)', color: form.type === t ? '#3b82f6' : '#64748b', border: `1px solid ${form.type === t ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '8px', padding: '0.4rem 1rem', fontWeight: '800', fontSize: '0.75rem', cursor: 'pointer' }}>{t}</button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Armazém de Origem</label>
                            <select value={form.originWarehouseId} onChange={e => setForm({ ...form, originWarehouseId: e.target.value })} style={selectStyle}>
                                <option value="">— Seleccionar —</option>
                                {warehouses.map(w => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Armazém de Destino</label>
                            <select value={form.destinationWarehouseId} onChange={e => setForm({ ...form, destinationWarehouseId: e.target.value })} style={selectStyle}>
                                <option value="">— Seleccionar —</option>
                                {warehouses.map(w => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <F label="Nome do Motorista *" val={form.driverName} set={v => setForm({ ...form, driverName: v })} placeholder="João Silva" />
                        <F label="NIF do Motorista" val={form.driverNif} set={v => setForm({ ...form, driverNif: v })} placeholder="000123456LA000" />
                        <F label="Matrícula do Veículo *" val={form.vehiclePlate} set={v => setForm({ ...form, vehiclePlate: v })} placeholder="LD-00-00-XX" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <F label="Nº Factura (opcional)" val={form.invoiceId} set={v => setForm({ ...form, invoiceId: v })} placeholder="ID da factura" />
                        <F label="Observações" val={form.notes} set={v => setForm({ ...form, notes: v })} placeholder="Transporte de mercadorias..." />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button onClick={emitGuide} disabled={saving} style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: 'white', border: 'none', padding: '0.9rem 2rem', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', opacity: saving ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield size={14} /> {saving ? 'A emitir...' : 'Emitir com Assinatura AGT'}
                        </button>
                        <button onClick={() => setShowForm(false)} style={{ background: 'rgba(255,255,255,0.04)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)', padding: '0.9rem 1.5rem', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            Cancelar
                        </button>
                        <p style={{ fontSize: '0.7rem', color: '#475569', margin: 0 }}>
                            Hash gerado automaticamente — guia encadeada na série {form.type}
                        </p>
                    </div>
                </div>
            )}

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                    <input type="text" placeholder="Pesquisar por número, motorista ou matrícula..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%', background: 'rgba(30,41,59,0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '0.9rem 1rem 0.9rem 2.8rem', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }} />
                </div>
                <button onClick={fetchData} style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '12px', padding: '0 1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '800', fontSize: '0.75rem', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                    <RefreshCw size={14} /> Actualizar
                </button>
            </div>

            {/* List */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '5rem', color: '#475569' }}>A carregar guias...</div>
            ) : filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem', background: 'rgba(30,41,59,0.2)', borderRadius: '28px', border: '2px dashed rgba(59,130,246,0.1)' }}>
                    <Truck size={48} style={{ opacity: 0.2, margin: '0 auto 1rem', display: 'block' }} />
                    <p style={{ fontWeight: '700', color: '#64748b', margin: 0 }}>Nenhuma guia de transporte encontrada.</p>
                    <p style={{ color: '#475569', fontSize: '0.85rem', marginTop: '0.4rem' }}>Clique em "Emitir Guia" para criar a primeira.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {filtered.map(g => {
                        const sc = STATUS_CONFIG[g.status] || STATUS_CONFIG.DRAFT;
                        const isExp = expanded === g.id;
                        return (
                            <div key={g.id} style={{ background: 'rgba(30,41,59,0.35)', backdropFilter: 'blur(20px)', borderRadius: '20px', border: `1px solid rgba(59,130,246,0.08)`, overflow: 'hidden', transition: 'all 0.2s' }}
                                onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(59,130,246,0.25)'}
                                onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(59,130,246,0.08)'}
                            >
                                <div onClick={() => setExpanded(isExp ? null : g.id)} style={{ padding: '1.2rem 1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                                    <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Truck size={20} color="#3b82f6" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.3rem' }}>
                                            <span style={{ fontFamily: 'monospace', fontSize: '1rem', fontWeight: '900', color: '#e2e8f0' }}>{g.guideNo || 'Rascunho'}</span>
                                            <span style={{ fontSize: '0.6rem', fontWeight: '900', padding: '0.2rem 0.7rem', borderRadius: '20px', textTransform: 'uppercase', background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>● {sc.label}</span>
                                            <span style={{ fontSize: '0.65rem', fontWeight: '800', padding: '0.15rem 0.6rem', borderRadius: '6px', background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>{g.type}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                                            {g.vehiclePlate && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Car size={12} /> {g.vehiclePlate}</span>}
                                            {g.driverName && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><User size={12} /> {g.driverName}</span>}
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={12} /> {new Date(g.date).toLocaleDateString('pt-AO')}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        {g.originWarehouse && g.destinationWarehouse && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(15,23,42,0.5)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                                                <span style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: '700' }}>{g.originWarehouse.code}</span>
                                                <span style={{ color: '#334155', fontSize: '0.8rem' }}>→</span>
                                                <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '700' }}>{g.destinationWarehouse.code}</span>
                                            </div>
                                        )}
                                        <button onClick={e => { e.stopPropagation(); window.open(`/api/stock/guides/${g.id}/print`, '_blank'); }} style={{ background: 'rgba(255,255,255,0.04)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '0.5rem 0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>
                                            <FileText size={13} /> PDF
                                        </button>
                                        <div style={{ color: '#475569' }}>{isExp ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</div>
                                    </div>
                                </div>

                                {isExp && (
                                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.03)', padding: '1.2rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <p style={{ fontSize: '0.6rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Assinatura AGT</p>
                                            <p style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: '#64748b', wordBreak: 'break-all', margin: 0 }}>{g.hash ? `${g.hash.substring(0, 40)}...` : '—'}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.6rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Controlo da Chave</p>
                                            <p style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>{g.hashControl || '—'}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.6rem', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Observações</p>
                                            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, fontStyle: g.notes ? 'normal' : 'italic' }}>{g.notes || 'Sem observações'}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const labelStyle: React.CSSProperties = { fontSize: '0.7rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '0.4rem' };
const selectStyle: React.CSSProperties = { width: '100%', background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.8rem 1rem', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' };

function F({ label, val, set, placeholder }: { label: string; val: string; set: (v: string) => void; placeholder?: string }) {
    return (
        <div>
            <label style={labelStyle}>{label}</label>
            <input type="text" value={val} onChange={e => set(e.target.value)} placeholder={placeholder} style={{ width: '100%', background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.8rem 1rem', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }} />
        </div>
    );
}
