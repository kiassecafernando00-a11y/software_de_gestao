import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const data = await request.json();
        const { amount, category, description, date } = data;

        if (!amount || !category) {
            return NextResponse.json({ error: 'Amount and Category are required' }, { status: 400 });
        }

        // Create a PENDING expense transaction
        const transaction = await prisma.transaction.create({
            data: {
                type: 'EXPENSE',
                amount: parseFloat(amount),
                category,
                description: description || 'Solicitação de Despesa',
                date: date ? new Date(date) : new Date(),
                status: 'PENDING',
                origin: 'REQUEST',
                userId: (session.user as any).id,
                paymentMethod: 'PENDING'
            }
        });

        return NextResponse.json(transaction);
    } catch (error) {
        console.error('Error creating expense request:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userRole = (session.user as any).role;
        const userId = (session.user as any).id;

        const whereClause: any = {
            origin: 'REQUEST'
        };

        // If not Admin/Manager, only see own requests
        if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
            whereClause.userId = userId;
        }

        const requests = await prisma.transaction.findMany({
            where: whereClause,
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { date: 'desc' }
        });

        return NextResponse.json(requests);

    } catch (error) {
        console.error('Error fetching expense requests:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
