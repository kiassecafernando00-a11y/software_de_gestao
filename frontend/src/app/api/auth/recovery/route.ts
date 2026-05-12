
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        // Even if user not found, we return 'success' to prevent email enumeration
        if (!user) {
            // Simulate delay to match real DB operation time
            await new Promise(resolve => setTimeout(resolve, 500));
            return NextResponse.json({ message: 'Se uma conta com este email existir, enviaremos um link de recuperação.' }, { status: 200 });
        }

        // Generate token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

        await prisma.user.update({
            where: { email },
            data: {
                resetToken,
                resetTokenExpiry,
            },
        });

        // determine base URL
        const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
        const host = req.headers.get('host') || 'localhost:3000';
        const resetLink = `${protocol}://${host}/reset-password?token=${resetToken}`;

        await sendPasswordResetEmail(email, resetLink);

        return NextResponse.json({ message: 'Se uma conta com este email existir, enviaremos um link de recuperação.' }, { status: 200 });

    } catch (error) {
        console.error('Recovery error:', error);
        return NextResponse.json({ error: 'Erro ao processar pedido' }, { status: 500 });
    }
}
