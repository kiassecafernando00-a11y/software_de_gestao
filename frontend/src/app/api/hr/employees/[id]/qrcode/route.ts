import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';
import QRCode from 'qrcode';

// FIXED NETWORK IP - Configure this once!
const FIXED_SERVER_IP = process.env.NEXT_PUBLIC_SERVER_IP || '192.168.8.158';
const SERVER_PORT = process.env.PORT || '3000';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: userId } = await params;

        console.log('📱 Generating QR Code for user:', userId);

        // Get user data
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                employeeCode: true,
                qrCode: true
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // TRAVA DE SEGURANÇA: QR Code permanente
        let qrCodeValue = user.qrCode;

        if (!qrCodeValue) {
            // Gerar apenas se não existir
            qrCodeValue = crypto
                .createHash('sha256')
                .update(`${user.id}-${process.env.NEXTAUTH_SECRET || 'default-secret'}`)
                .digest('hex')
                .substring(0, 16);

            await prisma.user.update({
                where: { id: userId },
                data: { qrCode: qrCodeValue }
            });

            console.log('✨ QR Code gerado e salvo:', qrCodeValue);
        } else {
            console.log('♻️ QR Code reutilizado:', qrCodeValue);
        }

        // 🔒 CRITICAL: URLs apontam DIRETO para página, não para API!
        // Isso permite funcionamento offline
        const baseUrl = `http://${FIXED_SERVER_IP}:${SERVER_PORT}`;

        // Encode employee data para passar na URL
        const employeeData = {
            employeeId: user.id,
            name: user.name,
            code: user.employeeCode,
            token: qrCodeValue
        };

        const checkinUrl = `${baseUrl}/attendance/scan?data=${encodeURIComponent(JSON.stringify(employeeData))}&type=CHECK_IN&auto=true`;
        const checkoutUrl = `${baseUrl}/attendance/scan?data=${encodeURIComponent(JSON.stringify(employeeData))}&type=CHECK_OUT&auto=true`;

        console.log('🔗 Direct QR URLs:', { checkinUrl, checkoutUrl, fixedIP: FIXED_SERVER_IP });


        // Generate QR code images
        const qrCodeCheckin = await QRCode.toDataURL(checkinUrl, {
            width: 1000,
            margin: 4,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#10b981',  // Green
                light: '#ffffff'
            }
        });

        const qrCodeCheckout = await QRCode.toDataURL(checkoutUrl, {
            width: 1000,
            margin: 4,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#3b82f6',  // Blue
                light: '#ffffff'
            }
        });

        return NextResponse.json({
            qrCodeCheckin,
            qrCodeCheckout,
            checkinUrl,
            checkoutUrl,
            token: qrCodeValue,
            fixedIP: FIXED_SERVER_IP,
            offlineCapable: true
        });

    } catch (error: any) {
        console.error('Error generating QR code:', error);
        return NextResponse.json({
            error: error.message
        }, { status: 500 });
    }
}
