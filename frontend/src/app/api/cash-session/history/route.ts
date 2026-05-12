import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const userId = searchParams.get('userId');

        const where: any = {};

        if (startDate) {
            where.startTime = { gte: new Date(startDate) };
        }
        if (endDate) {
            // End of the day
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            where.startTime = { ...where.startTime, lte: end };
        }
        if (userId && userId !== 'ALL') {
            where.userId = userId;
        }

        const sessions = await prisma.cashSession.findMany({
            where,
            include: {
                user: { select: { name: true, email: true } },
                _count: {
                    select: {
                        transactions: true,
                        invoices: true
                    }
                }
            },
            orderBy: {
                startTime: 'desc'
            }
        });

        // We can optionally add dynamic calculation here if 'calculatedTotal' stored in DB 
        // isn't considered the source of truth, but usually it should be.
        // For now, we return the stored session data.

        return NextResponse.json(sessions);

    } catch (error) {
        console.error('Error fetching session history:', error);
        return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
    }
}
