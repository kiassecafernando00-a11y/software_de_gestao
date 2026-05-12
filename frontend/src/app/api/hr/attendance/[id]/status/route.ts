import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const isAdmin = (session.user as any).role === 'ADMIN' || (session.user as any).role === 'MANAGER';
        if (!isAdmin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const { status } = body;

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        const updatedEntry = await prisma.timeEntry.update({
            where: { id },
            data: {
                status,
                approvedBy: (session.user as any).id
            }
        });

        return NextResponse.json(updatedEntry);

    } catch (error) {
        console.error('Error updating attendance status:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
