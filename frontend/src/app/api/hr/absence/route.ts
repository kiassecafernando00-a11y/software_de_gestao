import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { type, startDate, endDate, reason, document, pin } = body;

        let userId: string | null = null;
        let userName: string = 'Usuario';

        const session = await getServerSession(authOptions);
        if (session?.user) {
            userId = (session.user as any).id;
            userName = session.user.name || 'Usuario';
        } else if (pin) {
            // Check PIN
            const user = await prisma.user.findUnique({
                where: { pin }
            });
            if (user) {
                userId = user.id;
                userName = user.name;
            }
        }

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized: Session or Valid PIN required' }, { status: 401 });
        }

        // Validate dates

        // Validate dates
        if (new Date(startDate) > new Date(endDate)) {
            return NextResponse.json({ error: 'Invalid date range' }, { status: 400 });
        }

        // Create absence request
        const absence = await prisma.absence.create({
            data: {
                userId,
                type,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                reason,
                document,
                status: 'PENDING'
            }
        });

        return NextResponse.json(absence);
    } catch (error) {
        console.error('Create absence error:', error);
        return NextResponse.json({ error: 'Failed to create absence request' }, { status: 500 });
    }
}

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
        const status = searchParams.get('status');

        const where: any = {};

        if (targetUserId && isAdmin) {
            where.userId = targetUserId;
        } else if (!isAdmin) {
            where.userId = userId;
        }

        if (status) {
            where.status = status;
        }

        const absences = await prisma.absence.findMany({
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
                createdAt: 'desc'
            }
        });

        return NextResponse.json(absences);
    } catch (error) {
        console.error('Fetch absences error:', error);
        return NextResponse.json({ error: 'Failed to fetch absences' }, { status: 500 });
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
            where.startDate = {
                gte: new Date(startDate)
            };
            where.endDate = {
                lte: new Date(endDate)
            };
        }

        if (Object.keys(where).length === 0) {
            return NextResponse.json({ error: 'Please provide filters to clear absence history' }, { status: 400 });
        }

        const deleted = await prisma.absence.deleteMany({
            where
        });

        return NextResponse.json({
            message: 'Histórico de ausências limpo com sucesso',
            count: deleted.count
        });

    } catch (error) {
        console.error('Clear absence error:', error);
        return NextResponse.json({ error: 'Failed to clear absence history' }, { status: 500 });
    }
}
