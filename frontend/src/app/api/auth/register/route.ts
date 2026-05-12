import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const name = body.name;
        const password = body.password;
        // Normalize email to prevent case-sensitive duplicates
        const email = body.email ? body.email.toLowerCase() : null;

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 });
        }

        // Check system initialization status
        const userCount = await prisma.user.count();
        const isFirstUser = userCount === 0;



        // Check if user already exists (redundant check for race conditions, though unlikely with count check above for first user logic, good practice)
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ error: 'Este email já está registado' }, { status: 400 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        // First user -> ADMIN & APPROVED
        // Others -> USER & PENDING
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: isFirstUser ? 'ADMIN' : 'USER',
                status: isFirstUser ? 'APPROVED' : 'PENDING',
            },
        });

        const successMessage = isFirstUser
            ? 'Conta de Administrador configurada com sucesso!'
            : 'Registo recebido! Aguarde a aprovação do administrador.';

        return NextResponse.json({
            message: successMessage,
            userId: user.id
        }, { status: 201 });

    } catch (error: any) {
        console.error('Registration error:', error);

        // Handle Prisma Unique Constraint Violation (P2002)
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Este email já está registado (Erro de duplicidade)' }, { status: 400 });
        }

        return NextResponse.json({ error: 'Erro ao criar conta' }, { status: 500 });
    }
}
