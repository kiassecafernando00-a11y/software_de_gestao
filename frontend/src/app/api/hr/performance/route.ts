
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const searchParams = new URL(req.url).searchParams;
        const userId = searchParams.get('userId');

        const where: any = {};
        if (userId) where.userId = userId;

        const reviews = await prisma.performanceReview.findMany({
            where,
            include: {
                user: { select: { name: true, jobTitle: true, photoUrl: true } },
                reviewer: { select: { name: true } }
            },
            orderBy: { date: 'desc' }
        });

        return NextResponse.json(reviews);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching reviews' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();
        const { userId, rating, feedback, goals } = body;

        // Get current user (Reviewer)
        const currentUser = await prisma.user.findUnique({ where: { email: session.user?.email! } });
        if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const review = await prisma.performanceReview.create({
            data: {
                userId,
                reviewerId: currentUser.id, // Current user is the reviewer
                rating: parseInt(rating),
                feedback,
                goals,
                status: 'COMPLETED'
            }
        });

        return NextResponse.json(review);
    } catch (error) {
        return NextResponse.json({ error: 'Error creating review' }, { status: 500 });
    }
}
