'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFormatter } from 'next-intl';

interface Loan {
    id: string;
    amount: number;
    interest: number;
    total: number;
    paidAmount: number;
    status: string;
    date: string;
    dueDate?: string;
    borrowerName: string;
    description?: string;
}

export default function LoanStatement() {
    const searchParams = useSearchParams();
    const name = searchParams.get('name');
    const type = searchParams.get('type');

    const [loans, setLoans] = useState<Loan[]>([]);
    const [loading, setLoading] = useState(true);
    const format = useFormatter();

    useEffect(() => {
        if (name) {
            fetchLoans();
        }
    }, [name]);

    const fetchLoans = async () => {
        try {
            // Need a way to filter by name. Ideally backend supports filter.
            // For now, let's fetch all and filter client side as the API is simple list.
            const res = await fetch('/api/loans');
            if (res.ok) {
                const data: Loan[] = await res.json();
                const filtered = data.filter(l => l.borrowerName === name);
                setLoans(filtered);
            }
        } catch (error) {
            console.error('Failed to fetch loans');
        } finally {
            setLoading(false);
            setTimeout(() => window.print(), 500);
        }
    };

    const totalBorrowed = loans.reduce((acc, curr) => acc + curr.total, 0);
    const totalPaid = loans.reduce((acc, curr) => acc + curr.paidAmount, 0);
    const balance = totalBorrowed - totalPaid;

    if (loading) return <div className="p-8">Carregando...</div>;

    return (
        <div className="max-w-[210mm] mx-auto p-8 bg-white min-h-screen text-black">
            {/* Header */}
            <div className="flex justify-between items-start mb-8 border-b pb-4 border-gray-300">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-bold uppercase tracking-wide text-gray-800">Extrato de Empréstimos</h1>
                    <p className="text-sm text-gray-500 mt-1">Documento Financeiro</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg">{name}</p>
                    <p className="text-sm text-gray-500">{type === 'EMPLOYEE' ? 'Funcionário' : 'Cliente'}</p>
                    <p className="text-xs text-gray-400 mt-1">Gerado em: {new Date().toLocaleString('pt-AO')}</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Emprestado</p>
                    <p className="text-xl font-bold text-gray-800 mt-1">{format.number(totalBorrowed, { style: 'currency', currency: 'AOA' })}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Reembolsado</p>
                    <p className="text-xl font-bold text-emerald-600 mt-1">{format.number(totalPaid, { style: 'currency', currency: 'AOA' })}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-xs font-bold text-gray-500 uppercase">Saldo Devedor</p>
                    <p className="text-xl font-bold text-red-600 mt-1">{format.number(balance, { style: 'currency', currency: 'AOA' })}</p>
                </div>
            </div>

            {/* Detailed Table */}
            <table className="w-full text-sm border-collapse">
                <thead>
                    <tr className="bg-gray-100 text-gray-600 border-b border-gray-300">
                        <th className="py-2 px-3 text-left font-bold uppercase text-xs">Data</th>
                        <th className="py-2 px-3 text-left font-bold uppercase text-xs">Descrição / Notas</th>
                        <th className="py-2 px-3 text-right font-bold uppercase text-xs">Vencimento</th>
                        <th className="py-2 px-3 text-right font-bold uppercase text-xs">Valor Total</th>
                        <th className="py-2 px-3 text-right font-bold uppercase text-xs">Pago</th>
                        <th className="py-2 px-3 text-center font-bold uppercase text-xs">Estado</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {loans.map(loan => (
                        <tr key={loan.id}>
                            <td className="py-3 px-3">{new Date(loan.date).toLocaleDateString()}</td>
                            <td className="py-3 px-3 text-gray-500 italic max-w-xs truncate">{loan.description || 'Empréstimo'}</td>
                            <td className="py-3 px-3 text-right">{loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : '-'}</td>
                            <td className="py-3 px-3 text-right font-medium">{format.number(loan.total, { style: 'currency', currency: 'AOA' })}</td>
                            <td className="py-3 px-3 text-right text-emerald-600">{format.number(loan.paidAmount, { style: 'currency', currency: 'AOA' })}</td>
                            <td className="py-3 px-3 text-center text-xs">
                                <span className={`px-2 py-1 rounded-full font-bold ${loan.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {loan.status === 'PAID' ? 'PAGO' : 'ABERTO'}
                                </span>
                            </td>
                        </tr>
                    ))}
                    {loans.length === 0 && (
                        <tr>
                            <td colSpan={6} className="text-center py-8 text-gray-400 italic">Nenhum registro encontrado.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Footer */}
            <div className="mt-12 pt-8 border-t border-gray-300 flex justify-between text-xs text-gray-400">
                <p>Software de Gestão - Kiasoft</p>
                <p>Processado por computador</p>
            </div>
        </div>
    );
}
