import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    const now = new Date();
    const hour = now.getHours();
    const minutes = now.getMinutes();

    // Restrição de horário: Bloquear entrada após 17:30
    if (hour > 17 || (hour === 17 && minutes >= 30)) {
        return NextResponse.json({
            error: 'Horário de entrada encerrado (Limite: 17:30). Apenas saídas são permitidas.'
        }, { status: 400 });
    }

    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;

        if (!userId) {
            console.error('User ID not found in session:', session.user);
            return NextResponse.json({ error: 'User ID not found in session' }, { status: 400 });
        }

        // Verify user exists
        const userExists = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!userExists) {
            console.error('User not found in database:', userId);
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check if already checked in today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check for ANY open entry
        const openEntry = await prisma.timeEntry.findFirst({
            where: {
                userId,
                checkOut: null
            }
        });

        if (openEntry) {
            const entryDate = new Date(openEntry.date);
            const isToday = entryDate.toDateString() === today.toDateString();

            if (isToday) {
                return NextResponse.json({ error: 'Já registou entrada hoje' }, { status: 400 });
            } else {
                // It's an OLD entry (forgot to checkout)
                // Auto-close it as REJECTED (Invalid/Ausente)
                await prisma.timeEntry.update({
                    where: { id: openEntry.id },
                    data: {
                        checkOut: new Date(openEntry.date), // Close at check-in time (0 duration)
                        totalHours: 0,
                        status: 'REJECTED' // Mark as Absent/Invalid
                    }
                });
                // Continue to create new entry...
            }
        }

        // Create check-in
        const now = new Date();

        // Check for assigned shift
        const activeAssignment = await prisma.shiftAssignment.findFirst({
            where: {
                userId,
                effectiveDate: { lte: now },
                OR: [
                    { endDate: null },
                    { endDate: { gte: now } }
                ]
            },
            include: { shift: true }
        });

        // Determine Start Time (Default 08:00)
        let startHour = 8;
        let startMinute = 0;

        if (activeAssignment?.shift?.startTime) {
            const [h, m] = activeAssignment.shift.startTime.split(':').map(Number);
            if (!isNaN(h)) startHour = h;
            if (!isNaN(m)) startMinute = m;
        }

        const standardStart = new Date(now);
        standardStart.setHours(startHour, startMinute, 0, 0);

        let lateHours = 0;
        if (now > standardStart) {
            const diff = now.getTime() - standardStart.getTime();
            lateHours = diff / (1000 * 60 * 60);
        }

        const timeEntry = await prisma.timeEntry.create({
            data: {
                userId,
                date: now,
                checkIn: now,
                status: 'PENDING',
                lateHours: parseFloat(lateHours.toFixed(2))
            }
        });

        console.log('✅ Check-in successful:', timeEntry);
        return NextResponse.json(timeEntry);
    } catch (error: any) {
        console.error('❌ Check-in error details:', {
            message: error.message,
            code: error.code,
            meta: error.meta,
            stack: error.stack
        });
        return NextResponse.json({
            error: 'Failed to check in',
            details: error.message,
            code: error.code
        }, { status: 500 });
    }
}
