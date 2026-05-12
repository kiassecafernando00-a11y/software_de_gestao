import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const userRole = (session?.user as any)?.role;

        if (!session || (userRole !== 'ADMIN' && userRole !== 'MANAGER')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { id } = await params;
        const { status, notes } = await request.json(); // status: COMPLETED (Approved) or REJECTED

        if (!['COMPLETED', 'REJECTED', 'CANCELLED'].includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        const transaction = await prisma.transaction.update({
            where: { id },
            data: {
                status,
                // If approving (COMPLETED), assume it is a CASH withdrawal (Sangria)
                // This ensures it subtracts from the Physical Drawer balance
                paymentMethod: status === 'COMPLETED' ? 'CASH' : undefined,
                description: notes ? undefined : undefined
            }
        });

        return NextResponse.json(transaction);

    } catch (error) {
        console.error('Error updating expense request:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
