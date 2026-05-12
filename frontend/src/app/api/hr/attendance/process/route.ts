import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { date } = await req.json();
        if (!date) return NextResponse.json({ error: 'Data é obrigatória' }, { status: 400 });

        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate); startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(targetDate); endOfDay.setHours(23, 59, 59, 999);

        // 1. Get all APPROVED employees (Separation Logic)
        const employees = await prisma.user.findMany({
            where: {
                status: 'APPROVED',
                isEmployee: true
            }
        });

        // 2. Get existing TimeEntries for that day
        const existingEntries = await prisma.timeEntry.findMany({
            where: {
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        // 3. Get existing Absences (requests) for that day
        const existingAbsences = await prisma.absence.findMany({
            where: {
                endDate: { gte: startOfDay }, // Simplified overlap check
                startDate: { lte: endOfDay },
                status: 'APPROVED'
            }
        });

        const createdAbsences = [];

        // 4. Check each employee
        for (const emp of employees) {
            const hasEntry = existingEntries.some(e => e.userId === emp.id);
            const hasAbsence = existingAbsences.some(a => a.userId === emp.id);

            // If no entry and no approved absence => MARK ABSENT (Unjustified)
            if (!hasEntry && !hasAbsence) {
                // Check if we already created an unjustified absence for this day?
                // The 'Absence' model is for requests.
                // We typically represent "Falta" as an Absence record OR a TimeEntry with status 'ABSENT'.
                // Let's use Absence record with status 'REJECTED' or specific 'UNJUSTIFIED'?
                // Schema has 'status' (PENDING, APPROVED, REJECTED).
                // Maybe 'APPROVED' with reason 'Falta Injustificada' so it counts?
                // Or better: Create a TimeEntry with status 'ABSENT' and totalHours 0.
                // Let's go with creating an Absence record with APPROVED status but reasoning 'Falta Injustificada'
                // This way it appears in the Absence reports.

                // Ideally, we should check if an absence record already exists for this day (even if pending/rejected) to avoid duplicates.
                const alreadyMarked = await prisma.absence.findFirst({
                    where: {
                        userId: emp.id,
                        startDate: { gte: startOfDay, lte: endOfDay }
                    }
                });

                if (!alreadyMarked) {
                    const newAbsence = await prisma.absence.create({
                        data: {
                            userId: emp.id,
                            type: 'UNJUSTIFIED', // Custom type if schema allows string, else 'OTHER'
                            startDate: startOfDay,
                            endDate: endOfDay,
                            reason: 'Falta Injustificada (Automática)',
                            status: 'APPROVED', // Auto-approved as a fact
                        }
                    });
                    createdAbsences.push(newAbsence);
                }
            }
        }

        return NextResponse.json({
            message: 'Processamento concluído',
            createdCount: createdAbsences.length
        });

    } catch (error: any) {
        console.error("Error processing absences:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
