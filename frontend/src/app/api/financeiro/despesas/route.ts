import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { amount, reason, proofUrl } = await req.json();

        if (!amount || !reason) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        // Find active session
        const activeSession = await prisma.cashSession.findFirst({
            where: {
                userId: session.user.id,
                status: 'OPEN'
            }
        });

        const expense = await prisma.expenseRequest.create({
            data: {
                amount: parseFloat(amount),
                reason,
                proofUrl,
                userId: session.user.id,
                sessionId: activeSession?.id,
                status: 'PENDING'
            }
        });

        return NextResponse.json(expense);

    } catch (error) {
        console.error('Failed to create expense request', error);
        return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');

        const whereClause: any = {};

        // If not admin/manager, only show own requests
        if (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
            whereClause.userId = session.user.id;
        }

        if (status) {
            whereClause.status = status;
        }

        const requests = await prisma.expenseRequest.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json(requests);

    } catch (error) {
        console.error('Failed to fetch expense requests', error);
        return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
    }
}
