import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;

        // Find open time entry
        const timeEntry = await prisma.timeEntry.findFirst({
            where: {
                userId,
                checkOut: null
            },
            orderBy: {
                checkIn: 'desc'
            }
        });

        if (!timeEntry) {
            return NextResponse.json({ error: 'No active check-in found' }, { status: 400 });
        }

        const checkOutTime = new Date();
        const checkInTime = new Date(timeEntry.checkIn);

        // Check for assigned shift
        const activeAssignment = await prisma.shiftAssignment.findFirst({
            where: {
                userId,
                effectiveDate: { lte: checkOutTime },
                OR: [
                    { endDate: null },
                    { endDate: { gte: checkOutTime } }
                ]
            },
            include: { shift: true }
        });

        // Determine End Time (Default 18:00)
        let endHour = 18;
        let endMinute = 0;

        if (activeAssignment?.shift?.endTime) {
            const [h, m] = activeAssignment.shift.endTime.split(':').map(Number);
            if (!isNaN(h)) endHour = h;
            if (!isNaN(m)) endMinute = m;
        }

        const standardEnd = new Date(checkInTime);
        standardEnd.setHours(endHour, endMinute, 0, 0);

        // Calculate Early Exit
        let earlyExitHours = 0;
        if (checkOutTime < standardEnd) {
            const diffMs = standardEnd.getTime() - checkOutTime.getTime();
            earlyExitHours = diffMs / (1000 * 60 * 60);
        }

        // Calculate Overtime (after 18:00)
        let overtime = 0;
        if (checkOutTime > standardEnd) {
            const diffMs = checkOutTime.getTime() - standardEnd.getTime();
            overtime = diffMs / (1000 * 60 * 60);
        }

        // Calculate total hours
        const diff = checkOutTime.getTime() - checkInTime.getTime();
        const hours = diff / (1000 * 60 * 60);

        // Calculate break time if exists
        let breakHours = 0;
        if (timeEntry.breakStart && timeEntry.breakEnd) {
            const breakDiff = new Date(timeEntry.breakEnd).getTime() - new Date(timeEntry.breakStart).getTime();
            breakHours = breakDiff / (1000 * 60 * 60);
        }

        const totalHours = hours - breakHours;

        // Update time entry
        const updatedEntry = await prisma.timeEntry.update({
            where: { id: timeEntry.id },
            data: {
                checkOut: checkOutTime,
                totalHours: parseFloat(totalHours.toFixed(2)),
                overtime: parseFloat(overtime.toFixed(2)),
                earlyExitHours: parseFloat(earlyExitHours.toFixed(2)),
                status: 'APPROVED'
            }
        });

        return NextResponse.json(updatedEntry);
    } catch (error) {
        console.error('Check-out error:', error);
        return NextResponse.json({ error: 'Failed to check out' }, { status: 500 });
    }
}
