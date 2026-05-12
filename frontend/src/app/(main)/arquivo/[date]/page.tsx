'use client';

import { useState, useEffect, use } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Printer, FileText, Download } from 'lucide-react';
import Link from 'next/link';

interface Invoice {
    id: number;
    date: string;
    total: number;
    customerName: string | null;
    customerNif: string | null;
    client?: { name: string; nif: string | null };
    items: any[];
    user?: { name: string };
}

export default function DailyArchivePage({ params }: { params: Promise<{ date: string }> }) {
    const { date } = use(params);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/archive/days/${date}`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setInvoices(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [date]);

    const formattedDate = new Date(date).toLocaleDateString('pt-AO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Link href="/arquivo">
                    <Button variant="ghost" size="sm"><ArrowLeft size={18} /> Voltar</Button>
                </Link>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Arquivo do Dia</h1>
                    <p style={{ color: 'hsl(var(--color-text-muted))', textTransform: 'capitalize' }}>{formattedDate}</p>
                </div>
            </div>

            <Card>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Faturas Finalizadas ({invoices.length})</h2>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-success)' }}>
                        Total: {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(invoices.reduce((acc, curr) => acc + curr.total, 0))}
                    </div>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nº Fatura</TableHead>
                            <TableHead>Data/Hora</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Vendedor</TableHead>
                            <TableHead>Itens</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={7} className="text-center py-8">Carregando faturas...</TableCell></TableRow>
                        ) : invoices.length === 0 ? (
                            <TableRow><TableCell colSpan={7} className="text-center py-8">Nenhuma fatura encontrada para este dia.</TableCell></TableRow>
                        ) : invoices.map(inv => (
                            <TableRow key={inv.id}>
                                <TableCell style={{ fontFamily: 'monospace', fontWeight: 600 }}>#{inv.id.toString().padStart(6, '0')}</TableCell>
                                <TableCell style={{ textTransform: 'capitalize' }}>
                                    {new Date(inv.date).toLocaleString('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', weekday: 'short' })}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{inv.client?.name || inv.customerName || 'Consumidor Final'}</span>
                                        {(inv.client?.nif || inv.customerNif) && (
                                            <span className="text-xs text-gray-400">NIF: {inv.client?.nif || inv.customerNif}</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>{inv.user?.name || '-'}</TableCell>
                                <TableCell>{inv.items.length} item(ns)</TableCell>
                                <TableCell style={{ fontWeight: 700 }}>
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(inv.total)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Link href={`/invoices/${inv.id}/receipt`} target="_blank">
                                            <Button variant="ghost" size="sm" title="Imprimir Recibo (Térmico)">
                                                <Printer size={16} />
                                            </Button>
                                        </Link>
                                        <Link href={`/invoices/${inv.id}/print`} target="_blank">
                                            <Button variant="ghost" size="sm" title="Ver Fatura (A4)">
                                                <FileText size={16} />
                                            </Button>
                                        </Link>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
