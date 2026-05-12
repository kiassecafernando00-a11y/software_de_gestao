import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password, code } = body;

        // Basic validation
        if (!email || !password || !name) {
            return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
        }

        // Check if user exists
        const existing = await prisma.user.findUnique({
            where: { email }
        });

        if (existing) {
            return NextResponse.json({ error: 'Este email já está registrado.' }, { status: 400 });
        }

        // If code is provided, check admin setup token (optional security)
        // For now, we allow open registration if it's the first user, or if explicitly allowed.
        // But requested to "create new user", so we assume standard flow.

        const hashedPassword = await bcrypt.hash(password, 12);

        // Check if it's the first user (becomes Admin automatically)
        const userCount = await prisma.user.count();
        const role = userCount === 0 ? 'ADMIN' : 'USER';
        const status = 'APPROVED'; // Auto-approve for now to avoid "pending" lockouts

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                status
            }
        });

        return NextResponse.json({
            success: true,
            user: { id: user.id, email: user.email, role: user.role }
        });

    } catch (error: any) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Erro ao criar conta: ' + error.message }, { status: 500 });
    }
}
