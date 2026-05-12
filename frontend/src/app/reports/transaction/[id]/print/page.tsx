'use client';

import { use, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Printer, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Transaction {
    id: string;
    date: string;
    amount: number;
    description: string;
    type: 'INCOME' | 'EXPENSE';
    category: string;
    user: { name: string };
    paymentMethod: string;
}

interface SystemConfig {
    companyName: string;
    address: string;
    nif: string;
    logoUrl?: string;
    email?: string;
    phone?: string;
}

const ReceiptTemplate = ({
    transaction,
    config,
    label,
    style
}: {
    transaction: Transaction;
    config: SystemConfig | null;
    label: string;
    style?: React.CSSProperties;
}) => {
    const title = transaction.category.toLowerCase().includes('adiantamento')
        ? 'ADIANTAMENTO'
        : transaction.category.toUpperCase();

    return (
        <div style={{ height: '42%', display: 'flex', flexDirection: 'column', ...style }}>
            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #000', paddingBottom: '15px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    {config?.logoUrl ? (
                        <img src={config.logoUrl} style={{ height: '50px', maxWidth: '140px', objectFit: 'contain' }} alt="Logo" />
                    ) : (
                        <div style={{ width: '50px', height: '50px', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#374151', borderRadius: '8px', border: '2px dashed #d1d5db', fontSize: '10px' }}>LOGO</div>
                    )}
                    <div>
                        <h1 style={{ margin: 0, fontSize: '12pt', fontWeight: '900', textTransform: 'uppercase', color: '#111827', letterSpacing: '-0.5px' }}>
                            {config?.companyName || 'Sua Empresa'}
                        </h1>
                        <div style={{ marginTop: '4px', fontSize: '8pt', color: '#4b5563', lineHeight: '1.4' }}>
                            {config?.address && <div>{config.address}</div>}
                            {config?.nif && <div>NIF: <strong>{config.nif}</strong></div>}
                        </div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '14pt', fontWeight: '900', textTransform: 'uppercase', color: '#000', letterSpacing: '2px' }}>
                        {title}
                    </div>
                    <div style={{ fontSize: '8pt', color: '#6b7280', marginTop: '2px', fontWeight: '600' }}>
                        {label} - {transaction.type === 'INCOME' ? 'ENTRADA' : 'SAÍDA'}
                    </div>
                    <div style={{ marginTop: '5px', display: 'inline-block', backgroundColor: '#f3f4f6', padding: '2px 10px', borderRadius: '4px', fontSize: '8pt', fontWeight: 'bold', border: '1px solid #e5e7eb' }}>
                        Nº {transaction.id.slice(0, 8).toUpperCase()}
                    </div>
                </div>
            </div>

            {/* Amount and Details Wrapper */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '10px' }}>
                {/* Amount Box */}
                <div style={{
                    flex: '0 0 40%',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '20px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                }}>
                    <div style={{ fontSize: '8pt', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '5px' }}>
                        Valor Total
                    </div>
                    <div style={{ fontSize: '20pt', fontWeight: '900', color: '#0f172a', fontFamily: 'monospace' }}>
                        {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', notation: 'compact' }).format(transaction.amount)}
                    </div>
                    <div style={{ marginTop: '5px', fontSize: '9pt', color: '#475569', fontStyle: 'italic' }}>
                        ({transaction.amount.toLocaleString('pt-AO')} Kz)
                    </div>
                </div>

                {/* Main Details */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '10px', borderBottom: '1px solid #e2e8f0', padding: '8px 0' }}>
                        <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Beneficiário</div>
                        <div style={{ fontSize: '10pt', fontWeight: '600', color: '#0f172a' }}>{transaction.user?.name || 'Sistema'}</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '10px', borderBottom: '1px solid #e2e8f0', padding: '8px 0' }}>
                        <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Data</div>
                        <div style={{ fontSize: '10pt', color: '#1e293b' }}>
                            {format(new Date(transaction.date), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '10px', borderBottom: '1px solid #e2e8f0', padding: '8px 0' }}>
                        <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Categoria</div>
                        <div style={{ fontSize: '10pt', color: '#1e293b' }}>{transaction.category}</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '10px', borderBottom: '1px solid #e2e8f0', padding: '8px 0' }}>
                        <div style={{ fontSize: '9pt', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Descrição</div>
                        <div style={{ fontSize: '10pt', color: '#334155', fontStyle: 'italic' }}>
                            "{transaction.description}"
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer / Signatures - Pushed to bottom */}
            <div style={{ marginTop: 'auto', paddingTop: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '40px', marginBottom: '20px' }}>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ borderTop: '1px solid #000', paddingTop: '5px', margin: '0 20px' }}>
                            <div style={{ fontSize: '8pt', fontWeight: 'bold', textTransform: 'uppercase', color: '#000' }}>
                                A Gerência
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ borderTop: '1px solid #000', paddingTop: '5px', margin: '0 20px' }}>
                            <div style={{ fontSize: '8pt', fontWeight: 'bold', textTransform: 'uppercase', color: '#000' }}>
                                O Beneficiário
                            </div>
                            <div style={{ fontSize: '7pt', color: '#6b7280', marginTop: '2px' }}>{transaction.user?.name}</div>
                        </div>
                    </div>
                </div>

                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '5px', display: 'flex', justifyContent: 'space-between', fontSize: '7pt', color: '#94a3b8' }}>
                    <div>
                        Software de Gestão
                    </div>
                    <div>
                        Emitido: {format(new Date(), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function TransactionReceipt({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [config, setConfig] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [res, confRes] = await Promise.all([
                    fetch(`/api/financeiro/transactions/${id}`),
                    fetch('/api/settings')
                ]);

                if (res.ok) setTransaction(await res.json());
                if (confRes.ok) setConfig(await confRes.json());
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc', color: '#0f172a' }}>
            Carregando recibo...
        </div>
    );

    if (!transaction) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc', color: '#ef4444' }}>
            Transação não encontrada
        </div>
    );

    return (
        <div className="print-wrapper" style={{
            minHeight: '100vh',
            backgroundColor: '#e5e5e5', // Light background as requested
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '40px 20px',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <style jsx global>{`
                @media print {
                    @page { size: A4; margin: 0; }
                    body { background: white !important; margin: 0 !important; -webkit-print-color-adjust: exact; }
                    .no-print { display: none !important; }
                    .print-wrapper { 
                        background: white !important; 
                        padding: 0 !important; 
                        align-items: flex-start !important; 
                        display: block !important;
                    }
                    .page-container {
                        box-shadow: none !important;
                        margin: 0 !important;
                        width: 100% !important;
                        height: 100% !important;
                        max-height: 100vh !important;
                        border-radius: 0 !important;
                        padding: 20mm 15mm !important; /* Increased top margin for print */
                    }
                }
            `}</style>

            {/* Toolbar */}
            <div className="no-print" style={{
                width: '100%', maxWidth: '210mm', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'
            }}>
                <button
                    onClick={() => window.close()}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: 'none', color: '#374151', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}
                >
                    <ArrowLeft size={18} /> Voltar
                </button>
                <button
                    onClick={() => window.print()}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        background: '#0f172a', color: 'white', border: 'none',
                        padding: '10px 24px', borderRadius: '6px', cursor: 'pointer',
                        fontSize: '14px', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                >
                    <Printer size={18} /> IMPRIMIR
                </button>
            </div>

            {/* A4 Paper Container */}
            <div className="page-container" style={{
                width: '210mm',
                height: '297mm', // Fixed A4 Height
                backgroundColor: 'white',
                color: 'black',
                padding: '20mm 15mm', // Increased top padding for screen preview too
                boxShadow: '0 10px 30px rgba(0,0,0,0.1)', // Softer shadow
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
            }}>

                {/* Copy 1: Original */}
                <ReceiptTemplate transaction={transaction} config={config} label="ORIGINAL" />

                {/* Cut Line */}
                <div style={{ borderTop: '2px dashed #94a3b8', margin: '0', position: 'relative', height: '0' }}>
                    <span style={{
                        position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)',
                        backgroundColor: 'white', padding: '0 10px', fontSize: '8pt', color: '#94a3b8', fontWeight: 'bold'
                    }}>
                        RECORTAR AQUI
                    </span>
                </div>

                {/* Copy 2: Duplicate */}
                <ReceiptTemplate transaction={transaction} config={config} label="DUPLICADO" style={{ marginTop: '10mm' }} />

            </div>
        </div>
    );
}
