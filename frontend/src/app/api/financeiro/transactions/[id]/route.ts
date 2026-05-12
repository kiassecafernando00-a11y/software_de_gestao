import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const transaction = await prisma.transaction.findUnique({
            where: { id: params.id },
            include: {
                user: {
                    select: { name: true, email: true }
                },
                payrollItem: {
                    include: {
                        user: { select: { name: true, email: true } }
                    }
                }
            }
        });

        if (!transaction) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        // If this transaction is linked to a Payroll Item (Advance/Salary), 
        // the "Beneficiary" is the Employee, not the Admin who created it.
        const responseData = {
            ...transaction,
            user: transaction.payrollItem?.user || transaction.user
        };

        return NextResponse.json(responseData);
    } catch (error) {
        console.error('Error fetching transaction:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
