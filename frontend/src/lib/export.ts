/**
 * Sistema de Exportação Universal — PDF e Excel (XLSX)
 * Usado por todas as páginas de relatórios do sistema.
 */

// ─── PDF (via html2pdf.js) ────────────────────────────────────────────────────

export interface PdfExportOptions {
    /** Nome do ficheiro a guardar, sem extensão */
    filename: string;
    /** Orientação: 'portrait' | 'landscape'. Predefinição: 'portrait' */
    orientation?: 'portrait' | 'landscape';
    /** Margens em mm. Predefinição: 10 */
    margin?: number;
}

/**
 * Exporta o Histórico de Vendas para PDF usando jsPDF + AutoTable.
 * Esta abordagem é imune a problemas de CSS e tema dark, pois desenha os dados diretamente.
 */
export async function exportSalesHistoryPDF(options: {
    filename: string;
    company: any;
    invoices: any[];
    startDate: string;
    endDate: string;
    status: string;
}): Promise<void> {
    const { filename, company, invoices, startDate, endDate, status } = options;

    try {
        const { jsPDF } = await import('jspdf');
        const autoTable = (await import('jspdf-autotable')).default;

        const doc = new jsPDF();

        // --- CABEÇALHO ---
        doc.setFontSize(20);
        doc.setTextColor(0, 0, 0);
        doc.text(company?.companyName || 'Sistema de Gestão', 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(company?.address || '', 14, 28);
        doc.text(`NIF: ${company?.nif || ''} | Tel: ${company?.phone || ''}`, 14, 33);
        doc.text(company?.email || '', 14, 38);

        // Linha divisória
        doc.setDrawColor(200, 200, 200);
        doc.line(14, 42, 196, 42);

        // --- TÍTULO DO RELATÓRIO ---
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('RELATÓRIO DE HISTÓRICO DE VENDAS', 105, 52, { align: 'center' });

        // --- METADADOS ---
        doc.setFontSize(10);
        doc.text(`Período: ${startDate} até ${endDate}`, 14, 62);
        doc.text(`Estado: ${status === 'ALL' ? 'Todos' : status}`, 14, 67);
        doc.text(`Emitido em: ${new Date().toLocaleString('pt-AO')}`, 14, 72);

        // --- TABELA DE DADOS ---
        const tableBody = invoices.map(inv => [
            inv.invoiceNo || `#${inv.id}`,
            new Date(inv.date).toLocaleString('pt-AO'),
            inv.customerName || 'Consumidor Final',
            inv.user?.name || '-',
            inv.status === 'CANCELLED' ? 'CANCELADA' : inv.status === 'PAID' ? 'PAGA' : 'PENDENTE',
            new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(inv.total)
        ]);

        const totalValue = invoices.reduce((acc, inv) => acc + inv.total, 0);

        autoTable(doc, {
            startY: 80,
            head: [['Nº FATURA', 'DATA / HORA', 'CLIENTE', 'VENDEDOR', 'ESTADO', 'VALOR (AOA)']],
            body: tableBody,
            foot: [[
                { content: 'TOTAL ACUMULADO DO PERÍODO:', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } },
                { content: new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(totalValue), styles: { fontStyle: 'bold' } }
            ]],
            theme: 'striped',
            headStyles: { fillColor: [40, 40, 40], textColor: [255, 255, 255], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            styles: { fontSize: 8, cellPadding: 3 },
            columnStyles: {
                5: { halign: 'right' }
            }
        });

        // --- RODAPÉ ---
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(
                `Página ${i} de ${pageCount} - Processado por computador`,
                105,
                287,
                { align: 'center' }
            );
        }

        doc.save(`${filename}.pdf`);

    } catch (err) {
        console.error('Erro na exportação robusta PDF:', err);
        throw err;
    }
}

/**
 * Legado: Mantido por compatibilidade se outras páginas usarem, 
 * mas recomenda-se o uso de funções dedicadas como a de cima.
 */
export async function exportToPDF(
    elementOrHtml: HTMLElement | string,
    options: PdfExportOptions
): Promise<void> {
    const { filename, orientation = 'portrait', margin = 10 } = options;
    try {
        // @ts-ignore
        const html2pdf = (await import('html2pdf.js')).default;

        let content = elementOrHtml;

        // Se for um elemento, extraímos o HTML e injetamos estilos de reset para PDF
        if (typeof elementOrHtml !== 'string') {
            const styleBlock = `
                <style>
                    * { color: #000 !important; background: #fff !important; opacity: 1 !important; visibility: visible !important; }
                    table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #000 !important; }
                    th, td { border: 1px solid #000 !important; padding: 8px !important; font-family: sans-serif !important; }
                    .no-print { display: none !important; }
                </style>
            `;
            content = styleBlock + elementOrHtml.outerHTML;
        }

        const opt = {
            margin,
            filename: `${filename}.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                windowWidth: 1024 // Forçamos uma largura estável para renderização
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation },
        };

        // Gerar o PDF a partir de uma "janela virtual" de HTML
        await html2pdf().set(opt).from(content).save();

    } catch (err) {
        console.error('Erro ao exportar PDF legado:', err);
        throw err;
    }
}

// ─── EXCEL (via xlsx) ─────────────────────────────────────────────────────────

export interface ExcelColumn {
    header: string;
    key: string;
    width?: number;
}

export interface ExcelSheetData {
    sheetName: string;
    columns: ExcelColumn[];
    rows: Record<string, any>[];
    totals?: Record<string, any>;
}

export interface ExcelExportOptions {
    filename: string;
    sheets: ExcelSheetData[];
    /** Nome da empresa para o rodapé */
    companyName?: string;
}

/**
 * Exporta dados para Excel (.xlsx) com formatação de A4.
 * Gera ficheiro com cabeçalhos, dados, totais e rodapé.
 */
export async function exportToExcel(options: ExcelExportOptions): Promise<void> {
    const { filename, sheets, companyName } = options;
    try {
        const XLSX = await import('xlsx');
        const workbook = XLSX.utils.book_new();

        for (const sheetData of sheets) {
            const { sheetName, columns, rows, totals } = sheetData;

            // Cabeçalho da empresa
            const headerRow = [companyName || 'Sistema de Gestão Kiasoft', '', '', '', ''];
            const reportRow = [sheetName, '', '', '', ''];
            const dateRow = [`Emitido em: ${new Date().toLocaleString('pt-AO')}`, '', '', '', ''];
            const emptyRow = [''];

            // Cabeçalhos das colunas
            const colHeaders = columns.map((c) => c.header);

            // Linhas de dados com suporte a fórmulas
            const dataRows = rows.map((row) =>
                columns.map((col) => {
                    const val = row[col.key];
                    // Se for um objeto com fórmula { f: '...' }
                    if (val && typeof val === 'object' && val.f) {
                        return val;
                    }
                    return val !== undefined && val !== null ? val : '';
                })
            );

            // Linha de totais com suporte a fórmulas
            const totalRow = totals
                ? columns.map((col) => {
                    const val = totals[col.key];
                    if (val && typeof val === 'object' && val.f) return val;
                    return val !== undefined ? val : '';
                })
                : null;

            // Montar folha
            const aoaData = [
                headerRow,
                reportRow,
                dateRow,
                emptyRow,
                colHeaders,
                ...dataRows,
                ...(totalRow ? [emptyRow, totalRow] : []),
            ];

            const ws = XLSX.utils.aoa_to_sheet(aoaData);

            // Aplicar negrito aos cabeçalhos (aproximado via metadados de célula se necessário)
            // No xlsx simples, a formatação visual é limitada sem plugins de estilo, 
            // mas podemos garantir as dimensões e configurações de página.

            // Definir larguras das colunas
            ws['!cols'] = columns.map((col) => ({ wch: col.width ?? 20 }));

            // Configuração de Página para A4 e Ajuste de Largura
            ws['!pageSetup'] = {
                paperSize: 9, // A4
                orientation: 'portrait',
                scale: 100,
                fitToToPage: true,
                fitToWidth: 1,
                fitToHeight: 0
            };

            // Margens para parecer um documento oficial
            ws['!margins'] = { left: 0.7, right: 0.7, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 };

            XLSX.utils.book_append_sheet(workbook, ws, sheetName.substring(0, 31));
        }

        XLSX.writeFile(workbook, `${filename}.xlsx`);
    } catch (err) {
        console.error('Erro ao exportar Excel:', err);
        throw err;
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Formata número em moeda AOA */
export const fmtAOA = (val: number): string =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(val || 0);

/** Formata número simples (sem símbolo) */
export const fmtNum = (val: number, decimals = 2): string =>
    new Intl.NumberFormat('pt-AO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(val || 0);

/** Formata data para exibição em relatórios */
export const fmtDate = (date: string | Date): string => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
