import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const isAdmin = (session.user as any).role === 'ADMIN' || (session.user as any).role === 'MANAGER';

        const { searchParams } = new URL(req.url);
        const targetUserId = searchParams.get('userId');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const status = searchParams.get('status');

        // Build where clause
        const where: any = {};

        // Non-admins can only see their own records
        if (isAdmin) {
            if (targetUserId) {
                where.userId = targetUserId;
            }
            // If isAdmin and NO targetUserId, we show ALL (don't add userId to where)
        } else {
            where.userId = userId;
        }

        if (startDate && endDate) {
            where.date = {
                gte: new Date(startDate),
                lte: new Date(endDate)
            };
        }

        if (status) {
            where.status = status;
        }

        const entries = await prisma.timeEntry.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });

        return NextResponse.json(entries);
    } catch (error) {
        console.error('Fetch attendance error:', error);
        return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const isAdmin = (session?.user as any)?.role === 'ADMIN' || (session?.user as any)?.role === 'MANAGER';

        if (!isAdmin) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const targetUserId = searchParams.get('userId');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const where: any = {};

        if (targetUserId) {
            where.userId = targetUserId;
        }

        if (startDate && endDate) {
            where.date = {
                gte: new Date(startDate),
                lte: new Date(endDate)
            };
        }

        // Safety check: Don't allow deleting everything without ANY filter
        if (Object.keys(where).length === 0) {
            return NextResponse.json({ error: 'Please provide filters (User or Date Range) to clear history' }, { status: 400 });
        }

        const deleted = await prisma.timeEntry.deleteMany({
            where
        });

        console.log(`🗑️ Deleted ${deleted.count} time entries by admin ${session?.user?.email}`);

        return NextResponse.json({
            message: 'Histórico de ponto limpo com sucesso',
            count: deleted.count
        });

    } catch (error) {
        console.error('Clear attendance error:', error);
        return NextResponse.json({ error: 'Failed to clear attendance history' }, { status: 500 });
    }
}
