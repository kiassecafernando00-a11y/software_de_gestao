import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Printer, X, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface Invoice {
    id: string;
    date: string;
    total: number;
    customerName?: string;
    client?: { name: string };
    status: string;
    type: string;
}

interface POSInvoicesModalProps {
    onClose: () => void;
}

export function POSInvoicesModal({ onClose }: POSInvoicesModalProps) {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoices();
    }, []);

    async function fetchInvoices() {
        try {
            const res = await fetch('/api/invoices?limit=20');
            if (res.ok) {
                const data = await res.json();
                setInvoices(data);
            } else {
                toast.error('Erro ao carregar faturas');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        } finally {
            setLoading(false);
        }
    }

    const handlePrint = (id: string) => {
        window.open(`/invoices/${id}/print`, '_blank');
    };

    return (
        <div style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 100
        }}>
            <Card style={{
                width: '800px', maxHeight: '80vh',
                display: 'flex', flexDirection: 'column',
                background: 'rgba(30, 41, 59, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                padding: 0,
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={20} className="text-sky-400" />
                        Histórico de Vendas (Últimas 20)
                    </h2>
                    <Button variant="ghost" onClick={onClose} style={{ color: '#94a3b8' }}>
                        <X size={24} />
                    </Button>
                </div>

                {/* Content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                            <Loader2 className="animate-spin text-sky-500" size={32} />
                        </div>
                    ) : invoices.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                            Nenhuma venda encontrada.
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'left' }}>
                                    <th style={{ padding: '0.75rem' }}>Data</th>
                                    <th style={{ padding: '0.75rem' }}>Cliente</th>
                                    <th style={{ padding: '0.75rem' }}>Tipo</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Total</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'center' }}>Ação</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((inv) => (
                                    <tr key={inv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.95rem' }}>
                                        <td style={{ padding: '0.75rem', textTransform: 'capitalize' }}>
                                            {new Date(inv.date).toLocaleString('pt-AO', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td style={{ padding: '0.75rem', color: 'white' }}>
                                            {inv.customerName || inv.client?.name || 'Consumidor Final'}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                                                background: inv.type === 'INVOICE' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(250, 204, 21, 0.1)',
                                                color: inv.type === 'INVOICE' ? '#38BDF8' : '#FACC15'
                                            }}>
                                                {inv.type === 'INVOICE' ? 'FATURA' : 'PROFORMA'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 'bold' }}>
                                            {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(inv.total)}
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                            <Button
                                                onClick={() => handlePrint(inv.id)}
                                                size="sm"
                                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8' }}
                                                className="hover:bg-white/10 hover:text-white"
                                            >
                                                <Printer size={16} style={{ marginRight: '6px' }} /> Imprimir
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </Card>
        </div>
    );
}
