import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { month, year } = body; // Optional, defaults to current

        const targetDate = new Date();
        const targetMonth = month !== undefined ? month : targetDate.getMonth();
        const targetYear = year || targetDate.getFullYear();

        // 1. Define Range: First to Last day of month
        const startDate = new Date(targetYear, targetMonth, 1);
        const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

        // 2. Get all employees
        const employees = await prisma.user.findMany({
            where: { isEmployee: true, status: { not: 'REJECTED' } },
            select: { id: true, name: true }
        });

        const results = [];

        for (const employee of employees) {
            // 3. Get Time Entries for this period
            const entries = await prisma.timeEntry.findMany({
                where: {
                    userId: employee.id,
                    date: { gte: startDate, lte: endDate },
                    status: 'APPROVED' // Only count approved/valid entries
                }
            });

            let totalOvertime = 0;
            let totalLate = 0; // Late + EarlyExit

            entries.forEach(e => {
                totalOvertime += e.overtime || 0;
                totalLate += (e.lateHours || 0) + (e.earlyExitHours || 0);
            });

            // 4. Net Balance
            const netBalance = totalOvertime - totalLate;

            // 5. Check existing "Accumulated" absences to avoid duplication
            // We search for absences created with the specific reason for this month
            const existingAbsences = await prisma.absence.findMany({
                where: {
                    userId: employee.id,
                    startDate: { gte: startDate, lte: endDate },
                    reason: { contains: 'Falta por Acúmulo de Horas' }
                }
            });

            const alreadyPenalizedHours = existingAbsences.length * 24;

            // "Effective" Balance for checking new penalties
            // If Net is -50, and we already have 1 absence (24h), we have -26 remaining effective.
            // But wait, if we have -23 net, and 0 absences, we are fine.
            // If we have -25 net, and 0 absences -> Create 1.
            // If we have -25 net, and 1 absence (24h deducted)?
            // Real math: We want to see how many 24h chunks fit in total negative debt.
            // Total Debt = totalLate - totalOvertime (if Late > Overtime).

            const totalDebt = totalLate - totalOvertime;

            if (totalDebt >= 24) {
                const absencesNeeded = Math.floor(totalDebt / 24);
                const absencesExisting = existingAbsences.length;
                const absencesToCreate = absencesNeeded - absencesExisting;

                if (absencesToCreate > 0) {
                    // Create new absences
                    for (let i = 0; i < absencesToCreate; i++) {
                        await prisma.absence.create({
                            data: {
                                userId: employee.id,
                                startDate: new Date(), // Mark for today? Or end of month? Let's mark today.
                                endDate: new Date(),
                                type: 'UNEXCUSED',
                                reason: `Falta por Acúmulo de Horas (24h) - Mês ${targetMonth + 1}/${targetYear}`,
                                status: 'APPROVED'
                            }
                        });
                    }
                    results.push({
                        name: employee.name,
                        netBalance,
                        totalDebt,
                        newAbsences: absencesToCreate,
                        message: `Geradas ${absencesToCreate} faltas por débito de ${totalDebt.toFixed(2)}h`
                    });
                } else {
                    results.push({ name: employee.name, netBalance, message: 'Saldo negativo, mas sem novas faltas a gerar' });
                }
            } else {
                results.push({ name: employee.name, netBalance, message: 'Saldo OK' });
            }
        }

        return NextResponse.json({ success: true, results });

    } catch (error: any) {
        console.error('Error processing hourly balance:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
