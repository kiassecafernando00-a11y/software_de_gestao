import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
// Removed 'headers' import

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

        console.log('🔍 Check-out link accessed from IP:', ip);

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

        const now = new Date();
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Check today's entry
        const todayEntry = await prisma.timeEntry.findFirst({
            where: {
                userId: user.id,
                date: {
                    gte: today,
                    lt: tomorrow
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // No entry today → can't check out
        if (!todayEntry) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Sem registro de entrada hoje&name=${encodeURIComponent(user.name)}`);
        }

        // Already has checkout → reject
        if (todayEntry.checkOut) {
            return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Saída já registrada&name=${encodeURIComponent(user.name)}&time=${encodeURIComponent(new Date(todayEntry.checkOut).toLocaleTimeString('pt-AO'))}`);
        }

        // ALL CHECKS PASSED - UPDATE WITH CHECKOUT
        const checkInTime = new Date(todayEntry.checkIn);

        // Check for assigned shift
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

        // Calculate Early Exit (Left before 18:00)
        let earlyExitHours = 0;
        if (now < standardEnd) {
            const diffMs = standardEnd.getTime() - now.getTime();
            earlyExitHours = diffMs / (1000 * 60 * 60);
        }

        // Calculate Overtime (Left after 18:00)
        // Note: This replaces totalHours>8 approach, strictly following 18:00 rule
        let overtime = 0;
        if (now > standardEnd) {
            const diffMs = now.getTime() - standardEnd.getTime();
            overtime = diffMs / (1000 * 60 * 60);
        }

        const diffMs = now.getTime() - checkInTime.getTime();
        const totalHours = diffMs / (1000 * 60 * 60);

        await prisma.timeEntry.update({
            where: { id: todayEntry.id },
            data: {
                checkOut: now,
                totalHours: parseFloat(totalHours.toFixed(2)),
                overtime: parseFloat(overtime.toFixed(2)),
                earlyExitHours: parseFloat(earlyExitHours.toFixed(2)),
                status: 'APPROVED',
                checkOutMethod: 'QR_LINK'
            }
        });

        console.log('✅ CHECK-OUT successful:', user.name, 'at', now.toLocaleTimeString('pt-AO'), '| Total:', totalHours.toFixed(1), 'h');

        // Redirect to success page
        const successParams = new URLSearchParams({
            status: 'success',
            action: 'saida',
            name: user.name,
            time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
            date: now.toLocaleDateString('pt-AO'),
            totalHours: totalHours.toFixed(1)
        });

        if (overtime > 0) {
            successParams.set('overtime', overtime.toFixed(1));
        }

        return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?${successParams.toString()}`);

    } catch (error: any) {
        console.error('Check-out link error:', error);
        const baseUrl = getBaseUrl();
        return NextResponse.redirect(`${baseUrl}/rh/ponto/confirmacao?status=error&message=Erro ao processar registro`);
    }
}
