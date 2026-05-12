import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { calculateIRT } from '@/lib/agt/irt';

export async function GET(req: Request) {
    // List Payrolls
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payrolls = await prisma.payroll.findMany({
            orderBy: [{ year: 'desc' }, { month: 'desc' }]
        });
        return NextResponse.json(payrolls);
    } catch (error) {
        return NextResponse.json({ error: 'Error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    // Create New Payroll for a Month
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { month, year, adjustments } = await req.json();

        // Fetch users to include in Payroll
        const employees = await prisma.user.findMany({
            where: {
                status: 'APPROVED',
                isEmployee: true
            },
            include: {
                loans: {
                    where: { status: 'ACTIVE' }
                }
            }
        });

        const payrollItemsData = employees.map(emp => {
            // Find specific adjustment for this employee if provided
            const individualAdj = adjustments?.find((a: any) => a.userId === emp.id) || { bonus: 0, deductions: 0 };

            let loanDeductionAmount = 0;
            let notes = '';

            // Calculate Loan Deductions
            if (emp.loans && emp.loans.length > 0) {
                emp.loans.forEach(loan => {
                    const balance = loan.total - loan.paidAmount;
                    if (balance > 0) {
                        let toDeduct = loan.monthlyPayment > 0 ? loan.monthlyPayment : 0;
                        if (toDeduct > balance) toDeduct = balance;
                        loanDeductionAmount += toDeduct;
                        if (toDeduct > 0) {
                            notes += `Empréstimo (${loan.id.slice(-4)}): -${toDeduct.toFixed(2)}; `;
                        }
                    }
                });
            }

            // Calculations
            const baseSalary = emp.salary || 0;
            const bonus = individualAdj.bonus || 0;
            const grossSalary = baseSalary + bonus;

            // Calculate IRT (Income Tax) on gross salary
            const irtCalc = calculateIRT(grossSalary);
            const irtDeduction = irtCalc.irtAmount;

            // Total Deductions = Automatic (Loans + IRT) + Manual Input Adjustment
            const totalDeductions = loanDeductionAmount + irtDeduction + (individualAdj.deductions || 0);

            // Net Salary = Gross - Total Deductions
            const netSalary = grossSalary - totalDeductions;

            return {
                userId: emp.id,
                baseSalary: baseSalary,
                bonus: bonus,
                deductions: totalDeductions,
                netSalary: netSalary < 0 ? 0 : netSalary,
            };
        });

        const payroll = await prisma.payroll.create({
            data: {
                month,
                year,
                status: 'DRAFT',
                items: {
                    create: payrollItemsData
                }
            }
        });

        return NextResponse.json(payroll);

    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ error: error.message || 'Error' }, { status: 500 });
    }
}
