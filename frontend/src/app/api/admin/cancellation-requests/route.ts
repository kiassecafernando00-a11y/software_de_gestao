
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'PENDING';

        const requests = await prisma.invoiceCancellationRequest.findMany({
            where: {
                status: status
            },
            include: {
                invoice: {
                    select: {
                        id: true,
                        invoiceNo: true,
                        total: true,
                        date: true,
                        customerName: true
                    }
                },
                requester: {
                    select: { name: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(requests);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error fetching requests' }, { status: 500 });
    }
}
