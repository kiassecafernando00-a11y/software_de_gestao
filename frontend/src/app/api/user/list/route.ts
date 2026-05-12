
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const users = await prisma.user.findMany({
            where: {
                status: 'APPROVED',
                OR: [
                    { isEmployee: false }, // Pure system users
                    { role: { in: ['ADMIN', 'MANAGER'] } } // Admins/Managers always show up
                ]
            },
            orderBy: { name: 'asc' },
            select: {
                id: true,
                name: true,
                role: true
            }
        });

        return NextResponse.json(users);

    } catch (error) {
        console.error('Error fetching user list:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
