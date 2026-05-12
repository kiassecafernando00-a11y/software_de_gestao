import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';

export async function POST(req: Request) {
    try {
        // 1. Security Check: Only allow if no users exist (First Run) OR if Force Token is present
        const userCount = await prisma.user.count();
        const forceSetup = process.env.ADMIN_SETUP_TOKEN === 'ADMIN-CONTA';

        if (userCount > 0 && !forceSetup) {
            return NextResponse.json(
                { error: 'O sistema já foi configurado. Não é possível criar um novo admin por aqui.' },
                { status: 403 }
            );
        }

        const body = await req.json();
        const { adminName, email, password } = body;

        if (!adminName || !email || !password) {
            return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 });
        }

        // 2. Create System Config
        // Check if one exists, update it, or create new
        const existingConfig = await prisma.systemConfig.findFirst();

        await prisma.$transaction(async (tx) => {
            if (existingConfig) {
                // If exists, do nothing or just ensure defaults. 
                // We'll leave it as is to not overwrite if manual changes happened.
            } else {
                await tx.systemConfig.create({
                    data: {
                        companyName: "Minha Empresa (Configurar)",
                        nif: "999999999",
                        currency: 'Kz',
                        taxRate: 14,
                        primaryColor: '#2563eb',
                        secondaryColor: '#f59e0b'
                    }
                });
            }

            // 3. Create Admin User
            const hashedPassword = await hash(password, 12);
            await tx.user.create({
                data: {
                    name: adminName,
                    email,
                    password: hashedPassword,
                    role: 'ADMIN',
                    status: 'APPROVED'
                }
            });
        });

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error('Setup Error:', error);
        return NextResponse.json(
            { error: error.message || 'Falha ao configurar sistema.' },
            { status: 500 }
        );
    }
}
