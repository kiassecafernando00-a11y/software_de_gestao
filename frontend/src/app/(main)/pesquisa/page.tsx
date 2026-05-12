'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Package, Users, Search, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function SearchResults() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';

    const [results, setResults] = useState<{ products: any[], clients: any[] }>({ products: [], clients: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!query) return;

        setLoading(true);
        Promise.all([
            fetch('/api/products').then(r => r.json()),
            fetch('/api/clients').then(r => r.json())
        ]).then(([products, clients]) => {
            const lowerQ = query.toLowerCase();

            const filteredProducts = products.filter((p: any) =>
                p.name.toLowerCase().includes(lowerQ) ||
                p.code?.toLowerCase().includes(lowerQ)
            );

            const filteredClients = clients.filter((c: any) =>
                c.name.toLowerCase().includes(lowerQ) ||
                c.email?.toLowerCase().includes(lowerQ) ||
                c.nif?.includes(query)
            );

            setResults({ products: filteredProducts, clients: filteredClients });
        }).finally(() => setLoading(false));
    }, [query]);

    if (!query) return <div className="p-8 text-center text-gray-500">Digite algo para pesquisar...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.8rem', background: 'var(--bg-card)', borderRadius: '50%', color: 'var(--color-primary)' }}>
                    <Search size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Resultados da Pesquisa</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Termo: "{query}"</p>
                </div>
            </div>

            {/* Products Results */}
            <Card>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package size={20} className="text-blue-500" />
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Produtos ({results.products.length})</h2>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Código</TableHead>
                            <TableHead>Nome</TableHead>
                            <TableHead>Preço</TableHead>
                            <TableHead>Estoque</TableHead>
                            <TableHead>Ação</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? <TableRow><TableCell colSpan={5}>Pesquisando...</TableCell></TableRow> :
                            results.products.length === 0 ? <TableRow><TableCell colSpan={5}>Nenhum produto encontrado.</TableCell></TableRow> :
                                results.products.map(p => (
                                    <TableRow key={p.id}>
                                        <TableCell>{p.code}</TableCell>
                                        <TableCell>{p.name}</TableCell>
                                        <TableCell>{new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(p.price)}</TableCell>
                                        <TableCell>{p.stock}</TableCell>
                                        <TableCell>
                                            <Link href="/estoque" className="text-blue-500 hover:underline flex items-center gap-1">
                                                Ver <ArrowRight size={14} />
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                    </TableBody>
                </Table>
            </Card>

            {/* Clients Results */}
            <Card>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={20} className="text-purple-500" />
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Clientes ({results.clients.length})</h2>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nome</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Telefone</TableHead>
                            <TableHead>NIF</TableHead>
                            <TableHead>Ação</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? <TableRow><TableCell colSpan={5}>Pesquisando...</TableCell></TableRow> :
                            results.clients.length === 0 ? <TableRow><TableCell colSpan={5}>Nenhum cliente encontrado.</TableCell></TableRow> :
                                results.clients.map(c => (
                                    <TableRow key={c.id}>
                                        <TableCell>{c.name}</TableCell>
                                        <TableCell>{c.email}</TableCell>
                                        <TableCell>{c.phone}</TableCell>
                                        <TableCell>{c.nif}</TableCell>
                                        <TableCell>
                                            <Link href={`/clientes/${c.id}`} className="text-blue-500 hover:underline flex items-center gap-1">
                                                Ver Perfil <ArrowRight size={14} />
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div>Carregando pesquisa...</div>}>
            <SearchResults />
        </Suspense>
    );
}
