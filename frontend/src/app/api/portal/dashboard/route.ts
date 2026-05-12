import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const userId = session.user.id;

        // 1. Latest Payslip (Last PAID payroll)
        const latestPayslip = await prisma.payrollItem.findFirst({
            where: {
                userId: userId,
                payroll: { status: 'PAID' }
            },
            include: { payroll: true },
            orderBy: [
                { payroll: { year: 'desc' } },
                { payroll: { month: 'desc' } }
            ]
        });

        // 2. Pending Requests Count
        const pendingRequests = await prisma.employeeRequest.count({
            where: {
                userId: userId,
                status: 'PENDING'
            }
        });

        // 3. Next Vacation (Approved Absence of type 'VACATION' in the future)
        const nextVacation = await prisma.absence.findFirst({
            where: {
                userId: userId,
                type: 'VACATION',
                status: 'APPROVED',
                startDate: { gt: new Date() }
            },
            orderBy: { startDate: 'asc' }
        });

        // 4. Basic Profile Info for header
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { name: true, jobTitle: true, photoUrl: true }
        });

        return NextResponse.json({
            latestPayslip,
            pendingRequests,
            nextVacation,
            user
        });

    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ error: error.message || 'Error' }, { status: 500 });
    }
}
