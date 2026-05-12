import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 🔒 FIXED NETWORK IP - Same as QR generation!
const FIXED_SERVER_IP = process.env.NEXT_PUBLIC_SERVER_IP || '192.168.8.158';
const SERVER_PORT = process.env.PORT || '3000';

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
    try {
        const { token } = await params;

        console.log('🔍 QR Token:', token);

        // Detectar tipo (CHECK_IN ou CHECK_OUT)
        const isCheckin = token.endsWith('-in');
        const isCheckout = token.endsWith('-out');

        // Remover sufixo
        const cleanToken = token.replace(/-in$|-out$/, '');

        console.log('📋 Clean token:', cleanToken, 'Type:', isCheckin ? 'CHECK_IN' : 'CHECK_OUT');

        // Buscar usuário
        const user = await prisma.user.findFirst({
            where: { qrCode: cleanToken },
            select: { id: true, name: true, employeeCode: true }
        });

        if (!user) {
            console.error('❌ User not found for token:', cleanToken);
            // Usar IP FIXO
            const baseUrl = `http://${FIXED_SERVER_IP}:${SERVER_PORT}`;
            const errorUrl = new URL('/attendance/scan', baseUrl);
            errorUrl.searchParams.set('error', 'invalid');
            return NextResponse.redirect(errorUrl);
        }

        console.log('✅ User found:', user.name);

        // Dados do funcionário
        const employeeData = {
            employeeId: user.id,
            name: user.name,
            code: user.employeeCode
        };

        // 🔒 URL de redirecionamento com IP FIXO
        const baseUrl = `http://${FIXED_SERVER_IP}:${SERVER_PORT}`;
        const scanUrl = new URL('/attendance/scan', baseUrl);
        scanUrl.searchParams.set('data', JSON.stringify(employeeData));
        scanUrl.searchParams.set('type', isCheckin ? 'CHECK_IN' : 'CHECK_OUT');
        scanUrl.searchParams.set('auto', 'true');

        console.log('🔀 Redirect URL:', scanUrl.toString());

        return NextResponse.redirect(scanUrl);

    } catch (error: any) {
        console.error('💥 QR redirect error:', error);
        const baseUrl = `http://${FIXED_SERVER_IP}:${SERVER_PORT}`;
        const errorUrl = new URL('/attendance/scan', baseUrl);
        errorUrl.searchParams.set('error', 'server');
        return NextResponse.redirect(errorUrl);
    }
}
