
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        const where: any = {};
        if (userId) where.userId = userId;

        const absences = await prisma.absence.findMany({
            where,
            include: { user: { select: { name: true, email: true } } },
            orderBy: { startDate: 'desc' }
        });

        return NextResponse.json(absences);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching absences' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();
        const { userId, type, startDate, endDate, reason } = body;

        if (!userId || !startDate || !endDate) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const absence = await prisma.absence.create({
            data: {
                userId,
                type,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                reason,
                status: 'APPROVED' // Auto-approve for now or PENDING
            }
        });

        return NextResponse.json(absence);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating absence' }, { status: 500 });
    }
}
