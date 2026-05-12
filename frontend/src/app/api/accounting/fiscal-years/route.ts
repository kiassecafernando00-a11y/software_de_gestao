import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const fiscalYears = await prisma.fiscalYear.findMany({
            include: {
                periods: { orderBy: { month: 'asc' } }
            },
            orderBy: { year: 'desc' }
        });
        return NextResponse.json(fiscalYears);
    } catch (error) {
        console.error('GET /fiscal-years error:', error);
        return NextResponse.json({ error: 'Erro ao buscar exercícios' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { year, startDate, endDate, notes, branchId } = await request.json();

        if (!year || !startDate || !endDate) {
            return NextResponse.json({ error: 'Ano, data início e data fim são obrigatórios' }, { status: 400 });
        }

        const existing = await prisma.fiscalYear.findUnique({ where: { year: Number(year) } });
        if (existing) {
            return NextResponse.json({ error: `Exercício ${year} já existe.` }, { status: 409 });
        }

        // Create fiscal year with 12 accounting periods
        const fiscalYear = await prisma.fiscalYear.create({
            data: {
                year: Number(year),
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                notes,
                branchId: branchId || (session as any)?.user?.branchId,
                periods: {
                    create: Array.from({ length: 12 }, (_, i) => {
                        const month = i + 1;
                        const start = new Date(year, i, 1);
                        const end = new Date(year, i + 1, 0);
                        const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
                        return {
                            month,
                            name: `${monthNames[i]} ${year}`,
                            startDate: start,
                            endDate: end,
                            status: 'OPEN'
                        };
                    })
                }
            },
            include: { periods: { orderBy: { month: 'asc' } } }
        });

        await prisma.auditLog.create({
            data: {
                userId: (session as any)?.user?.id,
                action: 'CREATE',
                entity: 'FISCAL_YEAR',
                entityId: fiscalYear.id,
                details: `Exercício ${year} criado com 12 períodos.`
            }
        });

        return NextResponse.json(fiscalYear, { status: 201 });
    } catch (error) {
        console.error('POST /fiscal-years error:', error);
        return NextResponse.json({ error: 'Erro ao criar exercício' }, { status: 500 });
    }
}
