
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const loans = await prisma.loan.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                client: true,
                employee: true
            }
        });
        return NextResponse.json(loans);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch loans' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            amount,
            interest = 0,
            borrowerType,
            borrowerId,
            borrowerName: manualBorrowerName,
            notes,
            deductFromCash,
            dueDate,
            date,
            monthlyPayment = 0,
            installmentsCount = 1
        } = body;

        // Validation
        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'Valor deve ser maior que 0' }, { status: 400 });
        }

        let borrowerName = 'Desconhecido';
        let clientId = undefined;
        let employeeId = undefined;

        if (borrowerType === 'CLIENT') {
            const client = await prisma.client.findUnique({ where: { id: borrowerId } });
            if (!client) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 });
            borrowerName = client.name;
            clientId = client.id;
        } else if (borrowerType === 'EMPLOYEE') {
            const employee = await prisma.user.findUnique({ where: { id: borrowerId } });
            if (!employee) return NextResponse.json({ error: 'Funcionário não encontrado' }, { status: 404 });
            borrowerName = employee.name;
            employeeId = employee.id;
        } else if (borrowerType === 'OTHER') {
            if (!manualBorrowerName) return NextResponse.json({ error: 'Nome do beneficiário é obrigatório' }, { status: 400 });
            borrowerName = manualBorrowerName;
        }

        // --- SESSION LOGIC (Retroactive or Active) ---
        let targetSessionId = null;
        let activeSession = null;

        if (deductFromCash) {
            const today = new Date();
            const loanDateObj = date ? new Date(date) : new Date();
            const isBackdated = date && (
                loanDateObj.getDate() !== today.getDate() ||
                loanDateObj.getMonth() !== today.getMonth() ||
                loanDateObj.getFullYear() !== today.getFullYear()
            );

            if (isBackdated) {
                // 1. Find existing session for that day
                const startOfDay = new Date(loanDateObj); startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(loanDateObj); endOfDay.setHours(23, 59, 59, 999);

                const pastSession = await prisma.cashSession.findFirst({
                    where: {
                        userId: session.user.id,
                        startTime: { gte: startOfDay, lte: endOfDay }
                    }
                });

                if (pastSession) {
                    targetSessionId = pastSession.id;
                    activeSession = pastSession;
                } else {
                    // 2. Create Retroactive CLOSED Session
                    const newSession = await prisma.cashSession.create({
                        data: {
                            userId: session.user.id,
                            status: 'CLOSED',
                            startTime: loanDateObj,
                            endTime: loanDateObj,
                            initialAmount: 0
                        }
                    });
                    targetSessionId = newSession.id;
                    activeSession = newSession;
                }
            } else {
                // Active Session check
                activeSession = await prisma.cashSession.findFirst({
                    where: { userId: session.user.id, status: 'OPEN' }
                });

                if (!activeSession) {
                    return NextResponse.json({ error: 'É necessário abrir o caixa para deduzir o valor.' }, { status: 400 });
                }
                targetSessionId = activeSession.id;
            }
        }

        // Create Loan and Transaction (if applicable)
        const result = await prisma.$transaction(async (tx) => {
            const loan = await tx.loan.create({
                data: {
                    amount,
                    interest,
                    total: amount + interest,
                    paidAmount: 0,
                    monthlyPayment,
                    installmentsCount,
                    status: 'ACTIVE',
                    borrowerType,
                    borrowerName,
                    clientId,
                    employeeId,
                    dueDate: dueDate ? new Date(dueDate) : null,
                    notes,
                    date: date ? new Date(date) : new Date()
                }
            });

            if (deductFromCash && targetSessionId) {
                await tx.transaction.create({
                    data: {
                        type: 'EXPENSE',
                        category: 'Empréstimo',
                        amount: amount,
                        description: `Empréstimo para ${borrowerName}`,
                        userId: session.user.id,
                        sessionId: targetSessionId,
                        status: 'COMPLETED',
                        paymentMethod: 'CASH',
                        origin: 'MANUAL',
                        loanId: loan.id,
                        date: date ? new Date(date) : new Date()
                    }
                });

                // If it is an OPEN session, update current totals.
                // If it's a CLOSED (Backdated) session, we generally leave the totals as snapshots, 
                // BUT if we want reports to be consistent, we might not touch 'calculatedTotal' on closed sessions 
                // OR we do because we want to see what "should have been".
                // Current approach for backdated Sales/Expenses: We just link the transaction. Re-calc happens on demand or lazily.
                // For OPEN session, we MUST update.
                if (activeSession && activeSession.status === 'OPEN') {
                    await tx.cashSession.update({
                        where: { id: activeSession.id },
                        data: { calculatedTotal: { decrement: amount } }
                    });
                }
            }

            return loan;
        });

        return NextResponse.json(result);

    } catch (error) {
        console.error('Error creating loan:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
