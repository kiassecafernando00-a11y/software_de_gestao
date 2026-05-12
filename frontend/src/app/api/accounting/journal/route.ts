
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const body = await request.json();
        const { date, description, reference, lines } = body;

        // Validation: Debits must equal Credits
        const totalDebit = lines.reduce((sum: number, line: any) => sum + (line.debit || 0), 0);
        const totalCredit = lines.reduce((sum: number, line: any) => sum + (line.credit || 0), 0);

        if (Math.abs(totalDebit - totalCredit) > 0.01) {
            return NextResponse.json({
                error: `Unbalanced Entry: Debit (${totalDebit}) !== Credit (${totalCredit})`
            }, { status: 400 });
        }

        const entry = await prisma.journalEntry.create({
            data: {
                date: new Date(date),
                description,
                reference,
                status: 'POSTED',
                lines: {
                    create: lines.map((line: any) => ({
                        accountId: line.accountId,
                        description: line.description || description,
                        debit: line.debit || 0,
                        credit: line.credit || 0
                    }))
                }
            },
            include: { lines: true }
        });

        // Update Account Balances (Simplified for now, real systems calculate on fly or separate ledger)
        // For this implementation, we rely on summing lines for reports, so no need to update Account.balance column explicitly yet unless for caching.

        return NextResponse.json(entry);
    } catch (error) {
        console.error("Journal Entry Error:", error);
        return NextResponse.json({ error: 'Failed to post entry' }, { status: 500 });
    }
}
