import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const whereClause: any = {};

        if (userId && userId !== 'all') {
            whereClause.userId = userId;
        }

        if (startDate && endDate) {
            whereClause.startTime = {
                gte: new Date(startDate),
                lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }

        const sessions = await prisma.cashSession.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { name: true, email: true, role: true }
                },
                transactions: {
                    orderBy: { date: 'desc' }
                },
                invoices: {
                    select: { id: true, total: true, createdAt: true }
                },
                // We could include expense requests too if linked
                // expenseRequests: true 
            },
            orderBy: {
                startTime: 'desc'
            }
        });

        // Enrich data with expense requests if they are not directly linked in schema yet
        // In previous steps we linked ExpenseRequest to Session (sessionId).
        // Let's fetch them if not included above or use the relation if exists.
        // We defined 'expenseRequests' in CashSession model previously.
        // So we can include it.

        const enrichedSessions = await Promise.all(sessions.map(async (sess) => {
            const expenseRequests = await prisma.expenseRequest.findMany({
                where: { sessionId: sess.id }
            });
            return { ...sess, expenseRequests };
        }));

        return NextResponse.json(enrichedSessions);

    } catch (error) {
        console.error('Failed to fetch cash sessions report', error);
        return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
    }
}
