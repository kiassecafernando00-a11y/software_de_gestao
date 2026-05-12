import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        // Security: Validate cron secret (optional)
        const { searchParams } = new URL(req.url);
        const secret = searchParams.get('secret');

        if (secret !== process.env.CRON_SECRET && process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        console.log('🕐 Running absence check for:', today.toLocaleDateString('pt-AO'));

        // Get all active employees (not REJECTED status) - SEPARATION LOGIC
        const employees = await prisma.user.findMany({
            where: {
                status: {
                    not: 'REJECTED'
                },
                isEmployee: true
            },
            select: {
                id: true,
                name: true,
                email: true,
                mobilePhone: true
            }
        });

        const markedAbsences = [];
        const presentEmployees = [];

        for (const employee of employees) {
            // Check if employee has check-in today
            const todayEntry = await prisma.timeEntry.findFirst({
                where: {
                    userId: employee.id,
                    date: {
                        gte: today,
                        lt: tomorrow
                    }
                }
            });

            // Check if already has absence marked today
            const existingAbsence = await prisma.absence.findFirst({
                where: {
                    userId: employee.id,
                    startDate: {
                        lte: today
                    },
                    endDate: {
                        gte: today
                    }
                }
            });

            if (!todayEntry && !existingAbsence) {
                // No check-in and no absence → Mark automatic absence
                const absence = await prisma.absence.create({
                    data: {
                        userId: employee.id,
                        type: 'UNPAID',
                        startDate: today,
                        endDate: today,
                        reason: 'Falta automática - Sem registro de entrada até 15h',
                        status: 'PENDING',
                        isAutomatic: true
                    }
                });

                markedAbsences.push({
                    employee: employee.name,
                    absenceId: absence.id
                });

                console.log('❌ Marked absence for:', employee.name);

                // TODO: Send notification (email/SMS)
            } else {
                presentEmployees.push(employee.name);
            }
        }

        return NextResponse.json({
            success: true,
            date: today.toISOString(),
            totalEmployees: employees.length,
            markedAbsences: markedAbsences.length,
            presentEmployees: presentEmployees.length,
            details: {
                absent: markedAbsences,
                present: presentEmployees
            }
        });

    } catch (error: any) {
        console.error('Absence check error:', error);
        return NextResponse.json({
            error: 'Failed to check absences',
            details: error.message
        }, { status: 500 });
    }
}
