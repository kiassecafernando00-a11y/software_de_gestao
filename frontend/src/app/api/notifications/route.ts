import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// GET: Fetch unread notifications for the current user
export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const notifications = await prisma.notification.findMany({
            where: {
                user: { email: session.user.email },
                read: false
            },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        return NextResponse.json(notifications);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
    }
}

// POST: Create a notification (Internal use mostly)
// In a real app, this might be restricted to ADMIN or System calls only
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) { // Ideally check for ADMIN role
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { userId, title, message, type, link } = body;

        const notification = await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type: type || 'INFO',
                link
            }
        });

        return NextResponse.json(notification);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
    }
}

// PATCH: Mark as read
export async function PATCH(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Mark all for user or specific ID? Let's support "Mark All" for now or specific ID via body
        const body = await req.json();
        const { id } = body;

        if (id) {
            await prisma.notification.update({
                where: { id },
                data: { read: true }
            });
        } else {
            // Mark all as read for user
            await prisma.notification.updateMany({
                where: { user: { email: session.user.email }, read: false },
                data: { read: true }
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
    }
}
