import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
    // Regenerate/Sync Payroll for a specific ID
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { payrollId } = await req.json();

        if (!payrollId) return NextResponse.json({ error: 'Payroll ID required' }, { status: 400 });

        // 1. Get Payroll
        const payroll = await prisma.payroll.findUnique({
            where: { id: payrollId },
            include: { items: true }
        });

        if (!payroll) return NextResponse.json({ error: 'Payroll not found' }, { status: 404 });

        // 2. Get All Active Employees (Separation Logic)
        const allEmployees = await prisma.user.findMany({
            where: {
                status: 'APPROVED',
                isEmployee: true
            },
            include: { loans: { where: { status: 'ACTIVE' } } }
        });

        // 3. Find missing
        const existingUserIds = payroll.items.map(item => item.userId);
        const missingEmployees = allEmployees.filter(emp => !existingUserIds.includes(emp.id));

        // Note: We removed the "early return" here so we can process Removals even if no new adds.

        if (payroll.status === 'DRAFT' || payroll.status === 'PENDING') {

            // A. Update EXISTING items with latest Base Salary
            for (const item of payroll.items) {
                const emp = allEmployees.find(e => e.id === item.userId);
                if (emp) {
                    let deductionAmount = 0;
                    if (emp.loans && emp.loans.length > 0) {
                        emp.loans.forEach(loan => {
                            const balance = loan.total - loan.paidAmount;
                            if (balance > 0) {
                                let toDeduct = loan.monthlyPayment > 0 ? loan.monthlyPayment : 0;
                                if (toDeduct > balance) toDeduct = balance;
                                deductionAmount += toDeduct;
                            }
                        });
                    }

                    if (item.baseSalary !== emp.salary || item.deductions !== deductionAmount) {
                        await prisma.payrollItem.update({
                            where: { id: item.id },
                            data: {
                                baseSalary: emp.salary || 0,
                                deductions: deductionAmount,
                                netSalary: (emp.salary || 0) + item.bonus - deductionAmount
                            }
                        });
                    }
                }
            }

            // B. REMOVE items for users who are NO LONGER Active Employees
            const validUserIds = allEmployees.map(e => e.id);
            const itemsToRemove = payroll.items.filter(item => !validUserIds.includes(item.userId));

            if (itemsToRemove.length > 0) {
                await prisma.payrollItem.deleteMany({
                    where: { id: { in: itemsToRemove.map(i => i.id) } }
                });
                console.log(`[SYNC] Removed ${itemsToRemove.length} invalid items.`);
            }

            // C. ADD missing items
            if (missingEmployees.length > 0) {
                await prisma.payrollItem.createMany({
                    data: missingEmployees.map(emp => {
                        let deductionAmount = 0;
                        if (emp.loans && emp.loans.length > 0) {
                            emp.loans.forEach(loan => {
                                const balance = loan.total - loan.paidAmount;
                                if (balance > 0) {
                                    let toDeduct = loan.monthlyPayment > 0 ? loan.monthlyPayment : 0;
                                    if (toDeduct > balance) toDeduct = balance;
                                    deductionAmount += toDeduct;
                                }
                            });
                        }

                        return {
                            payrollId: payroll.id,
                            userId: emp.id,
                            baseSalary: emp.salary || 0,
                            netSalary: (emp.salary || 0) - deductionAmount < 0 ? 0 : (emp.salary || 0) - deductionAmount,
                            bonus: 0,
                            deductions: deductionAmount
                        };
                    })
                });
            }
        }

        // 5. Update timestamp
        await prisma.payroll.update({
            where: { id: payrollId },
            data: { updatedAt: new Date() }
        });

        return NextResponse.json({
            message: 'Sincronização concluída!',
            count: missingEmployees.length,
            addedNames: missingEmployees.map(e => e.name)
        });

    } catch (error: any) {
        console.error("SYNC ERROR DETAILED:", error);
        return NextResponse.json({ error: error.message || 'Erro interno ao sincronizar' }, { status: 500 });
    }
}
