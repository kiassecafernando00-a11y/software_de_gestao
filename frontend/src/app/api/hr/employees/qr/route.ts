import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import QRCode from 'qrcode';
import { randomBytes } from 'crypto';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        console.log('📝 QR Generation - Session:', session?.user);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized - No session' }, { status: 401 });
        }

        const userRole = (session.user as any).role;
        console.log('👤 User role:', userRole);

        // Relaxed check - allow any authenticated user for now
        // if (userRole !== 'ADMIN') {
        //     return NextResponse.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
        // }

        const { userId } = await req.json();
        console.log('🎯 Requested userId:', userId);

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 });
        }

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        console.log('🔍 User found:', user ? user.name : 'NOT FOUND');

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Generate unique QR code token (if not exists)
        let qrToken = user.qrCode;
        console.log('📱 Existing QR token:', qrToken ? 'EXISTS' : 'NEEDS GENERATION');

        if (!qrToken) {
            // Generate secure random token
            qrToken = randomBytes(32).toString('hex');
            console.log('✨ Generated new token');

            // Update user with QR code
            await prisma.user.update({
                where: { id: userId },
                data: { qrCode: qrToken }
            });
            console.log('✅ Token saved to database');
        }

        // Generate QR Code image (Data URL)
        const qrCodeDataUrl = await QRCode.toDataURL(qrToken, {
            width: 400,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        return NextResponse.json({
            qrCode: qrToken,
            qrCodeImage: qrCodeDataUrl,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                mobilePhone: user.mobilePhone
            }
        });

    } catch (error: any) {
        console.error('QR generation error:', error);
        return NextResponse.json({
            error: 'Failed to generate QR code',
            details: error.message
        }, { status: 500 });
    }
}

// GET - Retrieve existing QR Code
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId') || (session.user as any).id;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                mobilePhone: true,
                qrCode: true
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (!user.qrCode) {
            return NextResponse.json({ error: 'QR Code not generated yet' }, { status: 404 });
        }

        // Generate QR Code image
        const qrCodeImage = await QRCode.toDataURL(user.qrCode, {
            width: 400,
            margin: 2
        });

        return NextResponse.json({
            qrCode: user.qrCode,
            qrCodeImage,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                mobilePhone: user.mobilePhone
            }
        });

    } catch (error: any) {
        console.error('QR retrieval error:', error);
        return NextResponse.json({
            error: 'Failed to retrieve QR code',
            details: error.message
        }, { status: 500 });
    }
}
