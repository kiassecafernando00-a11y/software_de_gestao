/**
 * AGT COMPLIANCE: IRT (Imposto sobre Rendimento do Trabalho)
 * 
 * Tabela Progressiva de IRT em Angola 2024/2025
 * Fonte: Código do IRT - Lei 18/14 de 22 de Outubro, atualizada
 * 
 * ATENÇÃO: As taxas e escalões devem ser verificados anualmente com a AGT
 */

/**
 * Escalões de IRT em Angola (valores em Kwanzas)
 * Atualizado para 2024/2025
 */
export const IRT_BRACKETS = [
    { min: 0, max: 70000, rate: 0, deduction: 0 }, // Isento até 70.000 Kz
    { min: 70000.01, max: 100000, rate: 13, deduction: 9100 },
    { min: 100000.01, max: 150000, rate: 16, deduction: 12100 },
    { min: 150000.01, max: 200000, rate: 18, deduction: 15100 },
    { min: 200000.01, max: 300000, rate: 19, deduction: 17100 },
    { min: 300000.01, max: 500000, rate: 20, deduction: 20100 },
    { min: 500000.01, max: 1000000, rate: 21, deduction: 25100 },
    { min: 1000000.01, max: Infinity, rate: 22, deduction: 35100 }
];

export interface IRTCalculation {
    grossSalary: number;
    taxableSalary: number;
    irtRate: number;
    irtAmount: number;
    netSalary: number;
    bracket: typeof IRT_BRACKETS[0];
}

/**
 * Calcula IRT sobre salário bruto
 * 
 * Fórmula: IRT = (Salário Tributável × Taxa) - Parcela a Abater
 * 
 * @param grossSalary - Salário bruto mensal
 * @param exemptions - Valor de isenções (ex: subsídios isentos)
 * @returns Cálculo detalhado de IRT
 */
export function calculateIRT(grossSalary: number, exemptions: number = 0): IRTCalculation {
    // 1. Calcular salário tributável
    const taxableSalary = Math.max(0, grossSalary - exemptions);

    // 2. Encontrar escalão aplicável
    const bracket = IRT_BRACKETS.find(b => taxableSalary >= b.min && taxableSalary <= b.max);

    if (!bracket) {
        throw new Error(`Nenhum escalão de IRT encontrado para salário ${taxableSalary}`);
    }

    // 3. Calcular IRT
    let irtAmount = 0;
    if (bracket.rate > 0) {
        irtAmount = (taxableSalary * bracket.rate / 100) - bracket.deduction;
        irtAmount = Math.max(0, irtAmount); // IRT nunca pode ser negativo
    }

    // 4. Calcular salário líquido
    const netSalary = grossSalary - irtAmount;

    return {
        grossSalary,
        taxableSalary,
        irtRate: bracket.rate,
        irtAmount: parseFloat(irtAmount.toFixed(2)),
        netSalary: parseFloat(netSalary.toFixed(2)),
        bracket
    };
}

/**
 * Calcula IRT anual (para declarações)
 */
export function calculateAnnualIRT(monthlySalaries: number[]): {
    totalGross: number;
    totalIRT: number;
    totalNet: number;
    monthlyBreakdown: IRTCalculation[];
} {
    const breakdown = monthlySalaries.map(salary => calculateIRT(salary));

    return {
        totalGross: breakdown.reduce((sum, calc) => sum + calc.grossSalary, 0),
        totalIRT: breakdown.reduce((sum, calc) => sum + calc.irtAmount, 0),
        totalNet: breakdown.reduce((sum, calc) => sum + calc.netSalary, 0),
        monthlyBreakdown: breakdown
    };
}

/**
 * Determina se um salário está sujeito a IRT
 */
export function isSubjectToIRT(grossSalary: number): boolean {
    return grossSalary > 70000;
}

/**
 * Gera relatório de IRT para AGT (Modelo 1)
 * Formato para declaração mensal de retenções
 */
export interface IRTReport {
    month: number;
    year: number;
    employees: Array<{
        name: string;
        nif: string;
        grossSalary: number;
        irtAmount: number;
    }>;
    totalGross: number;
    totalIRT: number;
    paymentDueDate: Date; // 15 do mês seguinte
}

export function generateMonthlyIRTReport(
    month: number,
    year: number,
    employeeData: Array<{ name: string; nif: string; grossSalary: number }>
): IRTReport {
    const employees = employeeData.map(emp => {
        const calc = calculateIRT(emp.grossSalary);
        return {
            name: emp.name,
            nif: emp.nif,
            grossSalary: emp.grossSalary,
            irtAmount: calc.irtAmount
        };
    });

    // Data de pagamento: até ao dia 15 do mês seguinte
    const paymentDueDate = new Date(year, month, 15); // month is 0-indexed in Date

    return {
        month: month + 1, // Human readable (1-12)
        year,
        employees,
        totalGross: employees.reduce((sum, e) => sum + e.grossSalary, 0),
        totalIRT: employees.reduce((sum, e) => sum + e.irtAmount, 0),
        paymentDueDate
    };
}

/**
 * Valida se IRT foi calculado corretamente
 */
export function validateIRTCalculation(grossSalary: number, declaredIRT: number): {
    isValid: boolean;
    expectedIRT: number;
    difference: number;
} {
    const calc = calculateIRT(grossSalary);

    return {
        isValid: Math.abs(calc.irtAmount - declaredIRT) < 0.01,
        expectedIRT: calc.irtAmount,
        difference: declaredIRT - calc.irtAmount
    };
}
