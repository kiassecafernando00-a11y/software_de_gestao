import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
        }

        const body = await request.json();
        const { password } = body;

        if (!password) {
            return NextResponse.json({ error: 'Senha é obrigatória' }, { status: 400 });
        }

        // Get User
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        // Verify Password
        const isValid = await bcrypt.compare(password, user.password);

        if (isValid) {
            return NextResponse.json({ success: true, message: 'Senha verificada com sucesso' });
        } else {
            return NextResponse.json({ success: false, error: 'Senha incorreta' }, { status: 401 });
        }

    } catch (error) {
        console.error("Erro na verificação de senha:", error);
        return NextResponse.json({ error: 'Erro interno ao verificar senha' }, { status: 500 });
    }
}
