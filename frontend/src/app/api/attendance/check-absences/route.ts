import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const now = new Date();
        const currentHour = now.getHours();
        const employees = await prisma.user.findMany({
            where: { isEmployee: true, status: { not: 'REJECTED' } },
            select: { id: true, name: true }
        });

        console.log(`🕐 Checking absences for ${employees.length} employees...`);
        const absencesCreated: string[] = [];

        // 1. Retroactive Check (Last 30 days until Yesterday)
        const daysToCheck = 30;
        for (let i = 1; i <= daysToCheck; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            // Skip weekends (0=Sun, 6=Sat)
            const dayOfWeek = date.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) continue;

            await processAbsencesForDate(date, employees, absencesCreated, 'Falta Retroativa (Sistema fechado)');
        }

        // 2. Check Today (Only after 17:00)
        if (currentHour >= 17) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            await processAbsencesForDate(today, employees, absencesCreated, 'Falta automática - sem registro até 17:00');
        } else {
            console.log(`ℹ️ Hoje (${currentHour}:00) ainda não é 17:00. Pulando verificação do dia atual.`);
        }

        return NextResponse.json({
            success: true,
            absencesCreated: absencesCreated.length,
            details: absencesCreated
        });

    } catch (error: any) {
        console.error('Erro ao verificar faltas:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

async function processAbsencesForDate(
    date: Date,
    employees: { id: string, name: string }[],
    stats: string[],
    reason: string
) {
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);

    for (const employee of employees) {
        // Check for ANY entry (Present)
        const hasEntry = await prisma.timeEntry.findFirst({
            where: {
                userId: employee.id,
                date: { gte: date, lt: nextDay }
            }
        });

        if (hasEntry) continue; // Employee was present

        // Check for Justified Absence or existing Unexcused
        const hasAbsence = await prisma.absence.findFirst({
            where: {
                userId: employee.id,
                startDate: { lte: nextDay }, // Overlaps
                endDate: { gte: date }
            }
        });

        if (!hasAbsence) {
            // Mark Unexcused Absence
            await prisma.absence.create({
                data: {
                    userId: employee.id,
                    startDate: date,
                    endDate: date,
                    type: 'UNEXCUSED',
                    reason: reason,
                    status: 'APPROVED'
                }
            });
            stats.push(`${employee.name} - ${date.toLocaleDateString()}`);
            console.log(`❌ Falta criada para ${employee.name} em ${date.toLocaleDateString()}`);
        }
    }
}
