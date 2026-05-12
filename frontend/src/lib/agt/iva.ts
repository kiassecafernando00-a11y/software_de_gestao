/**
 * AGT COMPLIANCE: IVA (VAT) Calculation Utilities
 * 
 * Taxas de IVA em Angola (Código do IVA - Lei 7/19):
 * - 14% - Taxa Normal (bens e serviços gerais)
 * - 7%  - Taxa Reduzida (bens essenciais: alimentação básica, medicamentos)
 * - 0%  - Isento (exportações, saúde, educação, agricultura)
 */

export const IVA_RATES = {
    NORMAL: 14,
    REDUCED: 7,
    EXEMPT: 0
} as const;

export type IVARate = typeof IVA_RATES[keyof typeof IVA_RATES];

/**
 * Calcula IVA INCLUÍDO (quando o preço já inclui imposto)
 * Fórmula AGT: IVA = (Valor Com Imposto × Taxa) / (100 + Taxa)
 * 
 * Exemplo: Preço final = 1140 Kz,  Taxa = 14%
 * IVA = (1140 × 14) / 114 = 140 Kz
 * Base = 1140 - 140 = 1000 Kz
 */
export function calculateIVAIncluded(totalWithTax: number, taxRate: number) {
    if (taxRate === 0) {
        return {
            taxBase: totalWithTax,
            taxRate: 0,
            taxAmount: 0,
            grossTotal: totalWithTax
        };
    }

    const taxAmount = (totalWithTax * taxRate) / (100 + taxRate);
    const taxBase = totalWithTax - taxAmount;

    return {
        taxBase: parseFloat(taxBase.toFixed(2)),
        taxRate,
        taxAmount: parseFloat(taxAmount.toFixed(2)),
        grossTotal: totalWithTax
    };
}

/**
 * Calcula IVA EXCLUÍDO (quando o preço é a base e o imposto é adicionado)
 * Fórmula AGT: IVA = Base × (Taxa / 100)
 * 
 * Exemplo: Base = 1000 Kz, Taxa = 14%
 * IVA = 1000 × 0.14 = 140 Kz
 * Total = 1000 + 140 = 1140 Kz
 */
export function calculateIVAExcluded(taxBase: number, taxRate: number) {
    if (taxRate === 0) {
        return {
            taxBase,
            taxRate: 0,
            taxAmount: 0,
            grossTotal: taxBase
        };
    }

    const taxAmount = taxBase * (taxRate / 100);
    const grossTotal = taxBase + taxAmount;

    return {
        taxBase,
        taxRate,
        taxAmount: parseFloat(taxAmount.toFixed(2)),
        grossTotal: parseFloat(grossTotal.toFixed(2))
    };
}

/**
 * Determina a taxa de IVA aplicável baseado na categoria do produto/serviço
 * IMPORTANTE: Deve ser configurável por produto no futuro
 */
export function determineIVARate(category?: string): IVARate {
    // Categorias Isentas (Lista ilustrativa - deve ser configurável)
    const exemptCategories = [
        'SAUDE', 'EDUCACAO', 'EXPORTACAO', 'AGRICULTURA',
        'TRANSPORTE_PUBLICO', 'LIVROS', 'JORNAIS'
    ];

    // Categorias Taxa Reduzida (7%)
    const reducedCategories = [
        'ALIMENTACAO_BASICA', 'MEDICAMENTOS', 'AGUA', 'ELETRICIDADE'
    ];

    if (category) {
        const catUpper = category.toUpperCase();
        if (exemptCategories.some(ex => catUpper.includes(ex))) return IVA_RATES.EXEMPT;
        if (reducedCategories.some(red => catUpper.includes(red))) return IVA_RATES.REDUCED;
    }

    // Default: Taxa Normal (14%)
    return IVA_RATES.NORMAL;
}

/**
 * Valida se a taxa de IVA é legal em Angola
 */
export function isValidIVARate(rate: number): boolean {
    return Object.values(IVA_RATES).includes(rate as IVARate);
}

/**
 * Agrega totais de IVA por taxa (para relatórios fiscais)
 * Utilizado em: Mapa de Impostos, SAFT
 */
export interface IVABreakdown {
    taxRate: number;
    taxBase: number;
    taxAmount: number;
    grossTotal: number;
}

export function aggregateIVAByRate(items: Array<{
    taxRate: number;
    taxBase: number;
    taxAmount: number;
    total: number;
}>): IVABreakdown[] {
    const grouped = new Map<number, IVABreakdown>();

    for (const item of items) {
        const existing = grouped.get(item.taxRate);
        if (existing) {
            existing.taxBase += item.taxBase;
            existing.taxAmount += item.taxAmount;
            existing.grossTotal += item.total;
        } else {
            grouped.set(item.taxRate, {
                taxRate: item.taxRate,
                taxBase: item.taxBase,
                taxAmount: item.taxAmount,
                grossTotal: item.total
            });
        }
    }

    // Round all values
    return Array.from(grouped.values()).map(breakdown => ({
        taxRate: breakdown.taxRate,
        taxBase: parseFloat(breakdown.taxBase.toFixed(2)),
        taxAmount: parseFloat(breakdown.taxAmount.toFixed(2)),
        grossTotal: parseFloat(breakdown.grossTotal.toFixed(2))
    }));
}
