'use client';

import { useState, useRef } from 'react';
import { Download, FileSpreadsheet, Printer, Loader2, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';
import { exportToPDF, exportToExcel, type ExcelSheetData } from '@/lib/export';

interface ReportToolbarProps {
    /** Referência ao elemento HTML a capturar para PDF */
    printRef: React.RefObject<HTMLDivElement | null>;
    /** Nome do ficheiro a guardar (sem extensão) */
    filename: string;
    /** Título do relatório exibido na barra */
    title: string;
    /** Orientação do PDF: 'portrait' | 'landscape' */
    orientation?: 'portrait' | 'landscape';
    /** Dados para exportação Excel. Se omitido, botão Excel não aparece */
    excelData?: ExcelSheetData[];
    /** Nome da empresa para cabeçalho do Excel */
    companyName?: string;
    /** Callback para o botão Voltar. Se omitido, usa router.back() */
    onBack?: () => void;
    /** Conteúdo extra a adicionar no lado direito (ex: selectors de ano/mês) */
    children?: React.ReactNode;
}

/**
 * Barra de ferramentas padrão para todas as páginas de relatórios.
 * Inclui: Voltar, Imprimir, Exportar PDF e Exportar Excel.
 */
export function ReportToolbar({
    printRef,
    filename,
    title,
    orientation = 'portrait',
    excelData,
    companyName,
    onBack,
    children,
}: ReportToolbarProps) {
    const [pdfLoading, setPdfLoading] = useState(false);
    const [xlsLoading, setXlsLoading] = useState(false);

    const handleBack = () => {
        if (onBack) { onBack(); return; }
        window.history.back();
    };

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!printRef.current) { toast.error('Nada para exportar.'); return; }
        setPdfLoading(true);
        try {
            await exportToPDF(printRef.current, { filename, orientation });
            toast.success(`PDF "${filename}.pdf" guardado com sucesso!`);
        } catch {
            toast.error('Erro ao gerar PDF. Tente novamente.');
        } finally {
            setPdfLoading(false);
        }
    };

    const handleSaveExcel = async () => {
        if (!excelData || excelData.length === 0) { toast.warning('Sem dados para exportar.'); return; }
        setXlsLoading(true);
        try {
            await exportToExcel({ filename, sheets: excelData, companyName });
            toast.success(`Excel "${filename}.xlsx" guardado com sucesso!`);
        } catch {
            toast.error('Erro ao gerar Excel. Tente novamente.');
        } finally {
            setXlsLoading(false);
        }
    };

    return (
        <div
            className="no-print"
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem',
                background: 'rgba(30, 41, 59, 0.5)',
                backdropFilter: 'blur(20px)',
                padding: '0.875rem 1.5rem',
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.07)',
                flexWrap: 'wrap',
                gap: '1rem',
            }}
        >
            {/* Esquerda: Voltar + Título + Children (filtros) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                    onClick={handleBack}
                    style={{
                        background: 'rgba(255,255,255,0.04)',
                        color: '#94a3b8',
                        border: '1px solid rgba(255,255,255,0.08)',
                        padding: '0.6rem 1rem',
                        borderRadius: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.85rem',
                        transition: 'all 0.2s',
                    }}
                    onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                    onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                >
                    <ChevronLeft size={16} /> Voltar
                </button>

                <span
                    style={{
                        fontSize: '1rem',
                        fontWeight: '800',
                        color: 'white',
                        letterSpacing: '-0.2px',
                    }}
                >
                    {title}
                </span>

                {children}
            </div>

            {/* Direita: Botões de exportação */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {/* Imprimir */}
                <button
                    onClick={handlePrint}
                    style={{
                        background: 'rgba(255,255,255,0.04)',
                        color: '#94a3b8',
                        border: '1px solid rgba(255,255,255,0.08)',
                        padding: '0.6rem 1rem',
                        borderRadius: '12px',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s',
                    }}
                    onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                    onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                >
                    <Printer size={15} /> Imprimir
                </button>

                {/* Excel */}
                {excelData && (
                    <button
                        onClick={handleSaveExcel}
                        disabled={xlsLoading}
                        style={{
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            padding: '0.6rem 1.1rem',
                            borderRadius: '12px',
                            fontWeight: '800',
                            fontSize: '0.8rem',
                            cursor: xlsLoading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            opacity: xlsLoading ? 0.7 : 1,
                            transition: 'all 0.2s',
                        }}
                        onMouseOver={e => { if (!xlsLoading) e.currentTarget.style.background = 'rgba(16,185,129,0.2)'; }}
                        onMouseOut={e => { if (!xlsLoading) e.currentTarget.style.background = 'rgba(16,185,129,0.1)'; }}
                    >
                        {xlsLoading ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
                        Excel
                    </button>
                )}

                {/* PDF */}
                <button
                    onClick={handleSavePDF}
                    disabled={pdfLoading}
                    style={{
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '0.6rem 1.2rem',
                        borderRadius: '12px',
                        fontWeight: '800',
                        fontSize: '0.8rem',
                        cursor: pdfLoading ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        opacity: pdfLoading ? 0.7 : 1,
                        boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                        transition: 'all 0.2s',
                    }}
                    onMouseOver={e => { if (!pdfLoading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseOut={e => { if (!pdfLoading) e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    {pdfLoading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                    Guardar PDF
                </button>
            </div>
        </div>
    );
}
