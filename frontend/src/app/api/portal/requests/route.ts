import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const requests = await prisma.employeeRequest.findMany({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(requests);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { type, description } = await req.json();

        if (!type || !description) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const newRequest = await prisma.employeeRequest.create({
            data: {
                userId: session.user.id,
                type,
                description
            }
        });

        // Optional: Notify Admin (Not implemented here, but good place for it)

        return NextResponse.json(newRequest);

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
