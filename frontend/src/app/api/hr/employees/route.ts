import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { hash } from 'bcryptjs';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const employees = await prisma.user.findMany({
            where: { isEmployee: true },
            orderBy: { name: 'asc' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true, // Should be USER usually
                status: true,

                // HR Fields
                nif: true,
                jobTitle: true,
                phone: true,
                mobilePhone: true,
                emailPersonal: true,
                salary: true,
                photoUrl: true,
                employeeCode: true,
                loans: {
                    where: { status: 'ACTIVE' }
                }
            }
        });

        return NextResponse.json(employees);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching employees' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        let {
            name,
            email, // Login Email (auto-generated if missing)
            password,
            nif,
            identityCardNumber, // BI
            jobTitle,
            phone,
            mobilePhone,
            emailPersonal, // Contact Email
            address,
            addressNumber,
            addressComplement,
            neighborhood,
            city,
            province,
            birthDate,
            gender,
            maritalStatus,
            employeeCode,
            notes,
            salary,
            bankDetails,
            photoUrl,
            documentUrl,
            cvUrl
        } = body;

        // Auto-generate credentials for Login if missing
        if (!email) {
            const cleanName = name?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'funcionario';
            const randomSuffix = Math.floor(1000 + Math.random() * 9000);
            email = `${cleanName}.${randomSuffix}@empresa.local`;
        }

        if (!password) {
            password = 'Mudar@123'; // Default temporary password
        }

        // Basic Validation
        if (!name) {
            return NextResponse.json({ error: 'Nome do funcionário é obrigatório' }, { status: 400 });
        }

        // Check for existing email (and regenerate if auto-generated collision occurs - unlikely but safe)
        let existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser && body.email) {
            return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });
        } else if (existingUser) {
            // If auto-generated email exists, append another random suffix
            email = email.replace('@', `${Math.floor(Math.random() * 100)}@`);
        }

        const hashedPassword = await hash(password, 12);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: 'USER',
                status: 'APPROVED',

                // HR Specific Flags - SEPARATION LOGIC
                isEmployee: true,
                employeeOnly: true, // Created via HR = Employee Only (hidden from system users list)

                // HR & Personal
                nif: nif || 'N/A',
                identityCardNumber,
                jobTitle: jobTitle || 'Colaborador',
                employeeCode,

                // Detailed Address
                address: address || '',
                addressNumber,
                addressComplement,
                neighborhood,
                city,
                province,

                // Contact
                phone: phone || '',
                mobilePhone,
                emailPersonal,

                // Demographics
                gender,
                maritalStatus,
                birthDate: birthDate ? new Date(birthDate) : null,

                notes,

                // Finance & Docs
                salary: parseFloat(salary) || 0,
                bankDetails: bankDetails || '',
                photoUrl: photoUrl || '',
                documentUrl: documentUrl || '',
                cvUrl: cvUrl || ''
            }
        });

        const { password: _, ...userWithoutPassword } = newUser;
        return NextResponse.json(userWithoutPassword);

    } catch (error) {
        console.error('Error creating employee:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
