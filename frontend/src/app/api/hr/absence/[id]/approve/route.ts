import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const isAdmin = (session.user as any).role === 'ADMIN' || (session.user as any).role === 'MANAGER';
        if (!isAdmin) {
            return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const { id } = params;
        const body = await req.json();
        const { status } = body;

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        const approverName = (session.user as any).name;

        const updatedAbsence = await prisma.absence.update({
            where: { id },
            data: {
                status,
                approvedBy: approverName,
                approvedAt: new Date()
            }
        });

        return NextResponse.json(updatedAbsence);
    } catch (error) {
        console.error('Approve absence error:', error);
        return NextResponse.json({ error: 'Failed to update absence' }, { status: 500 });
    }
}
