
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    const session = await getServerSession(authOptions);

    // Security: Only Admins can view audit logs
    if (!session || session.user?.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const entity = searchParams.get('entity');
        const action = searchParams.get('action');

        const where: any = {};
        if (entity && entity !== 'ALL') where.entity = entity;
        if (action && action !== 'ALL') where.action = action;

        const logs = await prisma.auditLog.findMany({
            where,
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: limit
        });

        return NextResponse.json(logs);
    } catch (error) {
        console.error("Audit Fetch Error:", error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
