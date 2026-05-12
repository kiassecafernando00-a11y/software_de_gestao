import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payslips = await prisma.payrollItem.findMany({
            where: {
                userId: session.user.id,
                payroll: { status: 'PAID' }
            },
            include: {
                payroll: {
                    select: { month: true, year: true, status: true }
                }
            },
            orderBy: {
                payroll: {
                    createdAt: 'desc' // or year/month desc
                }
            }
        });

        // Sort manually if needed, but Prisma relation orderBy is tricky.
        // Better sort in JS if complex.
        payslips.sort((a, b) => {
            if (a.payroll.year !== b.payroll.year) return b.payroll.year - a.payroll.year;
            return b.payroll.month - a.payroll.month;
        });

        return NextResponse.json(payslips);

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
