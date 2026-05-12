import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        const whereClause: any = {};
        if (status === 'pending') {
            whereClause.status = { in: ['OPEN', 'PARTIAL'] };
        }

        const expenses = await prisma.expense.findMany({
            where: whereClause,
            include: {
                supplier: {
                    select: {
                        id: true,
                        name: true,
                        nif: true
                    }
                }
            },
            orderBy: {
                dueDate: 'asc'
            }
        });

        return NextResponse.json(expenses);
    } catch (error: any) {
        console.error('Error fetching expenses:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
