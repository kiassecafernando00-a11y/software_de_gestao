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

        const shifts = await prisma.workShift.findMany({
            where: {
                isActive: true
            },
            include: {
                assignments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    },
                    where: {
                        OR: [
                            { endDate: null },
                            { endDate: { gte: new Date() } }
                        ]
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });

        return NextResponse.json(shifts);
    } catch (error) {
        console.error('Fetch shifts error:', error);
        return NextResponse.json({ error: 'Failed to fetch shifts' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const isAdmin = (session.user as any).role === 'ADMIN' || (session.user as any).role === 'MANAGER';
        if (!isAdmin) {
            return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const body = await req.json();
        const { name, startTime, endTime, breakTime } = body;

        const shift = await prisma.workShift.create({
            data: {
                name,
                startTime,
                endTime,
                breakTime: parseInt(breakTime)
            }
        });

        return NextResponse.json(shift);
    } catch (error) {
        console.error('Create shift error:', error);
        return NextResponse.json({ error: 'Failed to create shift' }, { status: 500 });
    }
}
