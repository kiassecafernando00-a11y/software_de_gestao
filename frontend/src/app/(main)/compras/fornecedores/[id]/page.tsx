'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Truck, Phone, MapPin, Mail, ArrowLeft, FileText, DollarSign } from 'lucide-react';
import Link from 'next/link';

export default function SupplierDetailsPage() {
    const params = useParams();
    const [supplier, setSupplier] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'expenses' | 'payments'>('expenses');

    useEffect(() => {
        if (params?.id) {
            fetch(`/api/suppliers/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    setSupplier(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [params]);

    if (loading) return <div className="p-8">Carregando fornecedor...</div>;
    if (!supplier || supplier.error) return <div className="p-8">Fornecedor não encontrado.</div>;

    const formatMoney = (val: number) =>
        new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Link href="/fornecedores">
                    <Button variant="ghost" size="sm"><ArrowLeft size={18} /> Voltar</Button>
                </Link>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Perfil do Fornecedor</h1>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'start' }}>

                {/* Left Column: Info Card */}
                <Card style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'center', paddingBottom: '1.5rem', borderBottom: '1px solid hsl(var(--color-border))' }}>
                        <div style={{ width: '80px', height: '80px', backgroundColor: 'hsl(var(--color-primary))', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                            <Truck size={40} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{supplier.name}</h2>
                        <span style={{ fontSize: '0.875rem', padding: '0.25rem 0.75rem', backgroundColor: 'hsl(var(--color-bg-subtle))', borderRadius: '1rem' }}>
                            NIF: {supplier.nif || 'N/A'}
                        </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'hsl(var(--color-text-muted))' }}>
                            <Mail size={18} /> <span>{supplier.email || 'Sem email'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'hsl(var(--color-text-muted))' }}>
                            <Phone size={18} /> <span>{supplier.phone || 'Sem telefone'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'hsl(var(--color-text-muted))' }}>
                            <MapPin size={18} /> <span>{supplier.address || 'Sem endereço'}</span>
                        </div>
                        {supplier.website && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'hsl(var(--color-text-muted))' }}>
                                <span>🌐</span> <a href={supplier.website} target="_blank" className="text-blue-500 hover:underline">Website</a>
                            </div>
                        )}
                    </div>

                    {supplier.notes && (
                        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            <strong className="block mb-1">Notas:</strong>
                            {supplier.notes}
                        </div>
                    )}
                </Card>

                {/* Right Column: Active Tab Content */}
                <Card style={{ minHeight: '500px' }}>
                    <div style={{ display: 'flex', borderBottom: '1px solid hsl(var(--color-border))' }}>
                        <button
                            onClick={() => setActiveTab('expenses')}
                            style={{
                                flex: 1, padding: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                borderBottom: activeTab === 'expenses' ? '2px solid hsl(var(--color-primary))' : 'none',
                                color: activeTab === 'expenses' ? 'hsl(var(--color-primary))' : 'hsl(var(--color-text-muted))'
                            }}
                        >
                            <FileText size={18} /> Histórico de Despesas
                        </button>
                        <button
                            onClick={() => setActiveTab('payments')}
                            style={{
                                flex: 1, padding: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                borderBottom: activeTab === 'payments' ? '2px solid hsl(var(--color-primary))' : 'none',
                                color: activeTab === 'payments' ? 'hsl(var(--color-primary))' : 'hsl(var(--color-text-muted))'
                            }}
                        >
                            <DollarSign size={18} /> Pagamentos Realizados
                        </button>
                    </div>

                    <div style={{ padding: '1.5rem' }}>
                        {activeTab === 'expenses' && (
                            supplier.expenses && supplier.expenses.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Data</TableHead>
                                            <TableHead>Descrição</TableHead>
                                            <TableHead>Categoria</TableHead>
                                            <TableHead>Valor</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {supplier.expenses.map((exp: any) => (
                                            <TableRow key={exp.id}>
                                                <TableCell>{new Date(exp.createdAt).toLocaleDateString()}</TableCell>
                                                <TableCell>{exp.description}</TableCell>
                                                <TableCell>{exp.category || '-'}</TableCell>
                                                <TableCell>{formatMoney(exp.amount)}</TableCell>
                                                <TableCell>
                                                    <span style={{
                                                        fontSize: '0.75rem', padding: '0.1rem 0.5rem', borderRadius: '4px',
                                                        backgroundColor: exp.status === 'PAID' ? 'hsl(var(--color-success)/0.1)' : 'hsl(var(--color-warning)/0.1)',
                                                        color: exp.status === 'PAID' ? 'hsl(var(--color-success))' : 'hsl(var(--color-warning))'
                                                    }}>
                                                        {exp.status === 'PAID' ? 'PAGO' : 'PENDENTE'}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : <p className="text-center text-gray-500 p-8">Nenhuma despesa registrada para este fornecedor.</p>
                        )}

                        {activeTab === 'payments' && (
                            /* Note: This assumes we can filter transactions by supplier via expenses, 
                               but currently the API just returns expenses. 
                               We might need to map over expenses to show payments if not fetched separately.
                               The API route DOES include `expenses: { include: { transactions: true } }`.
                               So we can aggregate transactions from all expenses. */
                            (() => {
                                const allTransactions = supplier.expenses?.flatMap((e: any) => e.transactions || []) || [];
                                return allTransactions.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Data</TableHead>
                                                <TableHead>Descrição</TableHead>
                                                <TableHead>Despesa Ref.</TableHead>
                                                <TableHead>Método</TableHead>
                                                <TableHead>Valor</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {allTransactions.map((tx: any) => (
                                                <TableRow key={tx.id}>
                                                    <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                                                    <TableCell>{tx.description || 'Pagamento'}</TableCell>
                                                    <TableCell>{tx.expense?.description || '-'}</TableCell>
                                                    <TableCell>{tx.paymentMethod}</TableCell>
                                                    <TableCell style={{ color: 'hsl(var(--color-success))', fontWeight: 'bold' }}>
                                                        {formatMoney(tx.amount)}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : <p className="text-center text-gray-500 p-8">Nenhum pagamento registrado.</p>
                            })()
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
