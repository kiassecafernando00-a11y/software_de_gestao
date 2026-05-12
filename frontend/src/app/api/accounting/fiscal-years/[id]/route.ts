import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);
        const { id } = await params;
        const { status, periodId, periodStatus } = await request.json();

        // If updating a specific period
        if (periodId && periodStatus) {
            const period = await prisma.accountingPeriod.update({
                where: { id: periodId },
                data: {
                    status: periodStatus,
                    closedAt: periodStatus === 'CLOSED' ? new Date() : null,
                    closedBy: periodStatus === 'CLOSED' ? (session as any)?.user?.id : null,
                }
            });
            return NextResponse.json(period);
        }

        // Updating the fiscal year status
        const fiscalYear = await prisma.fiscalYear.update({
            where: { id },
            data: { status },
            include: { periods: { orderBy: { month: 'asc' } } }
        });

        await prisma.auditLog.create({
            data: {
                userId: (session as any)?.user?.id,
                action: 'UPDATE',
                entity: 'FISCAL_YEAR',
                entityId: id,
                details: `Exercício ${fiscalYear.year} marcado como ${status}.`
            }
        });

        return NextResponse.json(fiscalYear);
    } catch (error) {
        console.error('PATCH /fiscal-years/[id] error:', error);
        return NextResponse.json({ error: 'Erro ao actualizar exercício' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const fy = await prisma.fiscalYear.findUnique({ where: { id }, include: { periods: true } });
        if (!fy) return NextResponse.json({ error: 'Exercício não encontrado' }, { status: 404 });
        if (fy.status === 'CLOSED') {
            return NextResponse.json({ error: 'Não é possível eliminar um exercício fechado.' }, { status: 403 });
        }

        await prisma.accountingPeriod.deleteMany({ where: { fiscalYearId: id } });
        await prisma.fiscalYear.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('DELETE /fiscal-years/[id] error:', error);
        return NextResponse.json({ error: 'Erro ao eliminar exercício' }, { status: 500 });
    }
}
