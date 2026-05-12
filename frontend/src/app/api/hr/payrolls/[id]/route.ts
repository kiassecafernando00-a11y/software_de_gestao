import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payroll = await prisma.payroll.findUnique({
            where: { id: params.id },
            include: {
                items: {
                    include: {
                        user: {
                            select: { id: true, name: true, jobTitle: true, photoUrl: true, bankDetails: true, nif: true }
                        }
                    }
                }
            }
        });

        if (!payroll) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(payroll);
    } catch (error) {
        return NextResponse.json({ error: 'Error' }, { status: 500 });
    }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    // Update Items (Bonus, Deductions) OR Process Payment
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();
        const { action, items, deductionsTotal, bonusTotal, netTotal } = body;

        if (action === 'UPDATE_ITEMS') {
            // Bulk update items
            // Prisma doesn't do typical bulk update easily, so loop or transaction
            await prisma.$transaction(
                items.map((item: any) =>
                    prisma.payrollItem.update({
                        where: { id: item.id },
                        data: {
                            bonus: item.bonus,
                            deductions: item.deductions,
                            netSalary: item.netSalary
                        }
                    })
                )
            );

            // Update Payroll Totals
            const updatedPayroll = await prisma.payroll.update({
                where: { id: params.id },
                data: {
                    totalBase: items.reduce((acc: number, cur: any) => acc + cur.baseSalary, 0),
                    totalBonus: items.reduce((acc: number, cur: any) => acc + cur.bonus, 0),
                    totalDeductions: items.reduce((acc: number, cur: any) => acc + cur.deductions, 0),
                    totalNet: items.reduce((acc: number, cur: any) => acc + cur.netSalary, 0),
                    status: 'PROCESSED'
                }
            });

            return NextResponse.json(updatedPayroll);
        }

        if (action === 'PAY_ITEMS') {
            const { items: itemIds, paymentMethod } = body;
            const selectedMethod = paymentMethod || 'CASH';

            await prisma.$transaction(async (tx) => {
                // 1. Validate Items
                const dbItems = await tx.payrollItem.findMany({
                    where: { id: { in: itemIds }, payrollId: params.id }
                });

                if (dbItems.length === 0) throw new Error('Items not found');

                // 2. Process Each Item
                for (const item of dbItems) {
                    if (item.status === 'PAID') continue; // Skip already paid

                    // Create Transaction (Unlinked from Session = Accum. Fund)
                    await tx.transaction.create({
                        data: {
                            type: 'EXPENSE',
                            category: 'Salários',
                            amount: item.netSalary,
                            description: `Salário: ${await getUserName(tx, item.userId)} - ${params.id.substring(0, 6)}`,
                            userId: session.user.id,
                            sessionId: null, // Always Null to hit General Fund
                            status: 'COMPLETED',
                            paymentMethod: selectedMethod,
                            payrollItemId: item.id
                        }
                    });

                    // --- LOAN REPAYMENT LOGIC ---
                    // If there are deductions, we check if they correspond to active loans and update them.
                    if (item.deductions > 0) {
                        const activeLoans = await tx.loan.findMany({
                            where: { employeeId: item.userId, status: 'ACTIVE' },
                            orderBy: { date: 'asc' } // Pay oldest loans first
                        });

                        let remainingDeduction = item.deductions;

                        for (const loan of activeLoans) {
                            if (remainingDeduction <= 0) break;

                            const loanBalance = loan.total - loan.paidAmount;
                            if (loanBalance <= 0) continue;

                            // Use as much of the deduction as possible to pay this loan, up to the remaining balance
                            let amountToPay = remainingDeduction;
                            if (amountToPay > loanBalance) amountToPay = loanBalance;

                            if (amountToPay > 0) {
                                const newPaidAmount = loan.paidAmount + amountToPay;
                                const isFullyPaid = newPaidAmount >= loan.total - 0.01;

                                await tx.loan.update({
                                    where: { id: loan.id },
                                    data: {
                                        paidAmount: newPaidAmount,
                                        status: isFullyPaid ? 'PAID' : 'ACTIVE'
                                    }
                                });

                                remainingDeduction -= amountToPay;
                            }
                        }
                    }
                    // -----------------------------

                    // Update Item Status
                    await tx.payrollItem.update({
                        where: { id: item.id },
                        data: { status: 'PAID' }
                    });
                }

                // 3. Check if Payroll is Fully Paid
                const remainingPending = await tx.payrollItem.count({
                    where: { payrollId: params.id, status: { not: 'PAID' } }
                });

                if (remainingPending === 0) {
                    await tx.payroll.update({
                        where: { id: params.id },
                        data: { status: 'PAID' }
                    });
                }
            });

            // Return updated payroll
            const updatedPayroll = await prisma.payroll.findUnique({
                where: { id: params.id },
                include: { items: { include: { user: { select: { id: true, name: true, jobTitle: true, photoUrl: true, bankDetails: true, nif: true } } } } }
            });
            return NextResponse.json(updatedPayroll);
        }

        // Helper to get name efficiently
        async function getUserName(tx: any, userId: string) {
            const u = await tx.user.findUnique({ where: { id: userId }, select: { name: true } });
            return u?.name || 'Unknown';
        }

        if (action === 'REOPEN') {
            const payroll = await prisma.payroll.update({
                where: { id: params.id },
                data: { status: 'PENDING' }
            });
            return NextResponse.json(payroll);
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ error: error.message || 'Error' }, { status: 500 });
    }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Delete payroll with cascade delete of items
        // Note: If there are transactions linked to payrollItemId, we need to handle them
        const payroll = await prisma.payroll.findUnique({
            where: { id: params.id },
            include: { items: true }
        });

        if (!payroll) {
            return NextResponse.json({ error: 'Payroll not found' }, { status: 404 });
        }

        // NO RESTRICTIONS: Admin can delete any payroll regardless of status

        // Delete transactions related to this payroll (if any exist but marked not completed)
        await prisma.transaction.deleteMany({
            where: {
                payrollItemId: { in: payroll.items.map(item => item.id) }
            }
        });

        // Delete payroll (cascade will delete items)
        await prisma.payroll.delete({
            where: { id: params.id }
        });

        return NextResponse.json({
            success: true,
            message: 'Folha de salário apagada com sucesso. Relatórios atualizados.'
        });

    } catch (error: any) {
        console.error('DELETE PAYROLL ERROR:', error);
        return NextResponse.json({ error: error.message || 'Erro ao apagar folha' }, { status: 500 });
    }
}
