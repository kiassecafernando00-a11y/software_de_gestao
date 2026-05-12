import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const yearFilter = searchParams.get('year');
        const monthFilter = searchParams.get('month');

        // Fetch all PAID invoices with selected fields
        const invoices = await prisma.invoice.findMany({
            where: {
                status: 'PAID',
                ...(yearFilter && {
                    date: {
                        gte: new Date(`${yearFilter}-01-01`),
                        lte: new Date(`${yearFilter}-12-31T23:59:59`)
                    }
                })
            },
            select: {
                date: true,
                total: true
            },
            orderBy: {
                date: 'desc'
            }
        });

        const dailyStats = new Map<string, {
            date: string,
            count: number,
            total: number,
            weekday: string,
            month: number,
            year: number
        }>();

        const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

        for (const invoice of invoices) {
            const dateObj = new Date(invoice.date);
            const dateStr = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD

            const month = dateObj.getMonth() + 1;
            const year = dateObj.getFullYear();
            const weekday = weekdays[dateObj.getDay()];

            // Apply JS month filter if provided (Prisma filtering by month is more complex without raw SQL)
            if (monthFilter && month !== parseInt(monthFilter)) continue;

            if (!dailyStats.has(dateStr)) {
                dailyStats.set(dateStr, {
                    date: dateStr,
                    count: 0,
                    total: 0,
                    weekday,
                    month,
                    year
                });
            }

            const stats = dailyStats.get(dateStr)!;
            stats.count += 1;
            stats.total += invoice.total;
        }

        const result = Array.from(dailyStats.values()).sort((a, b) => b.date.localeCompare(a.date));

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error fetching archive days:', error);
        return NextResponse.json({ error: 'Failed to fetch archive days' }, { status: 500 });
    }
}
