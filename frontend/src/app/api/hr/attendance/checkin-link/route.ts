import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
// Removed 'headers' import as we can use req.headers or req.nextUrl

// Validate if IP is from local network
function isLocalNetwork(ip: string): boolean {
    const localRanges = [
        /^192\.168\./,
        /^10\./,
        /^172\.(1[6-9]|2[0-9]|3[01])\./,
        /^localhost$/,
        /^127\./,
        /^::1$/,
        /^::ffff:127\./
    ];

    return localRanges.some(range => range.test(ip));
}

export async function GET(req: NextRequest) {
    // Helper to get correct base URL from Host header
    const getBaseUrl = () => {
        const host = req.headers.get('host') || 'localhost:3000';
        return `http://${host}`;
    };

    try {
        const token = req.nextUrl.searchParams.get('token');
        const baseUrl = getBaseUrl();

        if (!token) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Token inválido`);
        }

        // Get client IP
        const forwarded = req.headers.get('x-forwarded-for');
        const realIp = req.headers.get('x-real-ip');
        const ip = forwarded?.split(',')[0] || realIp || 'unknown';

        console.log('🔍 Check-in link accessed from IP:', ip);

        // Validate network
        if (!isLocalNetwork(ip)) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Acesso negado - Fora da rede local`);
        }

        // Find user by QR token
        const user = await prisma.user.findUnique({
            where: { qrCode: token }
        });

        if (!user) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=QR Code inválido`);
        }

        // Check if it's after 15h and user has no entry yet
        const now = new Date();
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Check if already has absence today (marked by system)
        const todayAbsence = await prisma.absence.findFirst({
            where: {
                userId: user.id,
                isAutomatic: true,
                startDate: {
                    gte: today,
                    lt: tomorrow
                }
            }
        });

        if (todayAbsence) {
            // User has automatic absence - BLOCKED
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Registro bloqueado - Falta registrada às 15h&name=${encodeURIComponent(user.name)}`);
        }

        // Check time limit (15h = 15:00)
        const currentHour = now.getHours();

        // Check for stale entry (forgot checkout)
        const openEntry = await prisma.timeEntry.findFirst({
            where: { userId: user.id, checkOut: null }
        });

        if (openEntry) {
            const entryDate = new Date(openEntry.date);
            const isToday = entryDate.toDateString() === today.toDateString();
            if (!isToday) {
                // Auto-close stale
                await prisma.timeEntry.update({
                    where: { id: openEntry.id },
                    data: {
                        checkOut: new Date(openEntry.date),
                        totalHours: 0,
                        status: 'REJECTED'
                    }
                });
            }
        }

        // Check today's entry
        const todayEntry = await prisma.timeEntry.findFirst({
            where: {
                userId: user.id,
                date: {
                    gte: today,
                    lt: tomorrow
                }
            }
        });

        // Calculate Absence Threshold (e.g. 7 hours after start)
        // Default (Start 08:00) -> Cutoff 15:00
        // Shift (Start 13:30) -> Cutoff 20:30

        let shiftStartHour = 8;
        // Optimization: We fetch assignment later for calculation, but we need it here for validation.
        // To avoid double fetch, let's fetch it once early.
        // For now, to minimize diff complexity, I'll fetch it here and reuse variable if scope permits, 
        // or just accept the rule for now handles 08:00.
        // Actually, to fully support 13:30 start, we MUST fetch it here.

        // MOVED FETCH UP
        const activeAssignment = await prisma.shiftAssignment.findFirst({
            where: {
                userId: user.id,
                effectiveDate: { lte: now },
                OR: [
                    { endDate: null },
                    { endDate: { gte: now } }
                ]
            },
            include: { shift: true }
        });

        if (activeAssignment?.shift?.startTime) {
            const [h] = activeAssignment.shift.startTime.split(':').map(Number);
            if (!isNaN(h)) shiftStartHour = h;
        }

        // Absence Cutoff Logic
        // Morning Shift (Start < 12:00): Cutoff 13:00
        // Afternoon Shift (Start >= 12:00): Cutoff 15:00
        let cutoffHour = 13; // Default Morning Cutoff

        if (shiftStartHour >= 12) {
            cutoffHour = 15;
        }

        // If no entry and after cutoff -> reject as Absent
        if (!todayEntry && currentHour >= cutoffHour) {
            const shiftName = shiftStartHour < 12 ? 'Manhã' : 'Tarde';
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Falta Automática - Limite excedido (${cutoffHour}h) para turno da ${shiftName}&name=${encodeURIComponent(user.name)}`);
        }

        // If already has entry → reject (can't check in twice)
        if (todayEntry) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Entrada já registrada hoje&name=${encodeURIComponent(user.name)}&time=${encodeURIComponent(new Date(todayEntry.checkIn).toLocaleTimeString('pt-AO'))}`);
        }

        // ALL CHECKS PASSED - CREATE ENTRY
        // ALL CHECKS PASSED - CREATE ENTRY
        const deviceInfo = req.headers.get('user-agent') || 'Unknown device';

        // Calculate Lateness (Standard: 08:00)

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
            const diffMs = now.getTime() - standardStart.getTime();
            lateHours = diffMs / (1000 * 60 * 60);
        }

        await prisma.timeEntry.create({
            data: {
                userId: user.id,
                date: now,
                checkIn: now,
                status: 'PENDING',
                checkInMethod: 'QR_LINK',
                ipAddress: ip,
                deviceInfo: deviceInfo,
                lateHours: parseFloat(lateHours.toFixed(2))
            }
        });

        console.log('✅ CHECK-IN successful:', user.name, 'at', now.toLocaleTimeString('pt-AO'));

        // Redirect to success page
        const successParams = new URLSearchParams({
            status: 'success',
            action: 'entrada',
            name: user.name,
            time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
            date: now.toLocaleDateString('pt-AO')
        });

        return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?${successParams.toString()}`);

    } catch (error: any) {
        console.error('Check-in link error:', error);
        const baseUrl = getBaseUrl();
        return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Erro ao processar registro`);
    }
}
