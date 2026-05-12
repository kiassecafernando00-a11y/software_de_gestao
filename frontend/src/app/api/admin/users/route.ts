
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status'); // Optional filter

        const where: any = {};
        if (status) {
            where.status = status;
        }

        // SEPARATION LOGIC (STRICT):
        // 1. Always show Admins/Managers/Cashiers (role != USER)
        // 2. For 'USER' role (Visitante):
        //    - MUST NOT be flagged as employee (isEmployee: false)
        //    - MUST NOT have 'employeeOnly' flag
        //    - MUST NOT have a Job Title (which implies they were created via HR)
        where.OR = [
            { role: { not: 'USER' } },
            {
                AND: [
                    { role: 'USER' },
                    { isEmployee: false },
                    { employeeOnly: false },
                    { OR: [{ jobTitle: null }, { jobTitle: '' }] }
                ]
            }
        ];

        const users = await prisma.user.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                createdAt: true,
                nif: true,
                jobTitle: true,
                phone: true,
                address: true,
                salary: true,
                bankDetails: true,
                photoUrl: true,
                documentUrl: true,
                cvUrl: true,
                identityCardNumber: true,
                birthDate: true,
                maritalStatus: true,
                employeeCode: true,
                branchId: true,
                branch: { select: { id: true, name: true } },
            }
        });

        return NextResponse.json(users);

    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { userId, status, role, branchId } = await req.json();

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const data: any = {};
        if (status) data.status = status;
        if (role) data.role = role;
        if (branchId !== undefined) data.branchId = branchId;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data
        });

        // Optional: Create Audit Log here if AuditLog table exists
        // await prisma.auditLog.create({...})

        return NextResponse.json(updatedUser);

    } catch (error) {
        console.error('Error updating user:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('id');

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        if (userId === session.user.id) {
            return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
        }

        await prisma.user.delete({
            where: { id: userId }
        });

        return NextResponse.json({ message: 'User deleted' });

    } catch (error) {
        console.error('Error deleting user:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
