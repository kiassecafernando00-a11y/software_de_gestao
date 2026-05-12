import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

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

export async function POST(req: Request) {
    try {
        const { qrCode } = await req.json();

        if (!qrCode) {
            return NextResponse.json({ error: 'QR Code is required' }, { status: 400 });
        }

        // Get client IP
        const headersList = await headers();
        const forwarded = headersList.get('x-forwarded-for');
        const realIp = headersList.get('x-real-ip');
        const ip = forwarded?.split(',')[0] || realIp || 'unknown';

        console.log('🔍 Scan attempt from IP:', ip);

        // Validate network (optional - comment out for testing)
        /* if (!isLocalNetwork(ip)) {
            return NextResponse.json({ 
                error: 'Acesso negado: Dispositivo fora da rede local',
                ip 
            }, { status: 403 });
        } */

        // Find user by QR code
        const user = await prisma.user.findUnique({
            where: { qrCode: qrCode }
        });

        if (!user) {
            return NextResponse.json({ error: 'QR Code inválido' }, { status: 404 });
        }

        // Check today's entry
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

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

        const now = new Date();
        const deviceInfo = headersList.get('user-agent') || 'Unknown device';

        // Logic: If no entry today OR already has checkout → CHECK IN
        // If has entry without checkout → CHECK OUT
        if (!todayEntry || todayEntry.checkOut) {
            // CHECK IN
            const newEntry = await prisma.timeEntry.create({
                data: {
                    userId: user.id,
                    date: now,
                    checkIn: now,
                    status: 'PENDING',
                    checkInMethod: 'QR_SCAN',
                    ipAddress: ip,
                    deviceInfo: deviceInfo
                }
            });

            console.log('✅ CHECK-IN:', user.name, 'at', now.toLocaleTimeString('pt-AO'));

            return NextResponse.json({
                action: 'CHECK_IN',
                message: `Entrada registrada com sucesso!`,
                entry: newEntry,
                user: {
                    name: user.name,
                    mobilePhone: user.mobilePhone
                },
                time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })
            });

        } else {
            // CHECK OUT
            const checkInTime = new Date(todayEntry.checkIn);
            const diffMs = now.getTime() - checkInTime.getTime();
            const totalHours = diffMs / (1000 * 60 * 60);
            const overtime = Math.max(0, totalHours - 8); // 8h = workday

            const updatedEntry = await prisma.timeEntry.update({
                where: { id: todayEntry.id },
                data: {
                    checkOut: now,
                    totalHours: parseFloat(totalHours.toFixed(2)),
                    overtime: parseFloat(overtime.toFixed(2)),
                    checkOutMethod: 'QR_SCAN'
                }
            });

            console.log('✅ CHECK-OUT:', user.name, 'at', now.toLocaleTimeString('pt-AO'), '| Total:', totalHours.toFixed(1), 'h');

            return NextResponse.json({
                action: 'CHECK_OUT',
                message: `Saída registrada com sucesso!`,
                entry: updatedEntry,
                user: {
                    name: user.name,
                    mobilePhone: user.mobilePhone
                },
                time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
                totalHours: totalHours.toFixed(1),
                overtime: overtime > 0 ? overtime.toFixed(1) : null
            });
        }

    } catch (error: any) {
        console.error('QR Scan error:', error);
        return NextResponse.json({
            error: 'Erro ao processar QR Code',
            details: error.message
        }, { status: 500 });
    }
}
