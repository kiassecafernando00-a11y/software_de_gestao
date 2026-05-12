import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST - Employee justifies absence
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const { absenceId, justification, document } = await req.json();

        if (!absenceId || !justification) {
            return NextResponse.json({ error: 'absenceId and justification are required' }, { status: 400 });
        }

        // Verify absence belongs to user
        const absence = await prisma.absence.findUnique({
            where: { id: absenceId }
        });

        if (!absence) {
            return NextResponse.json({ error: 'Absence not found' }, { status: 404 });
        }

        if (absence.userId !== userId) {
            return NextResponse.json({ error: 'Unauthorized - Not your absence' }, { status: 403 });
        }

        // Update absence with justification
        const updated = await prisma.absence.update({
            where: { id: absenceId },
            data: {
                justification,
                document: document || absence.document,
                justifiedAt: new Date(),
                justifiedBy: userId,
                status: 'PENDING' // Reset to pending for admin review
            }
        });

        return NextResponse.json({
            success: true,
            absence: updated
        });

    } catch (error: any) {
        console.error('Justify absence error:', error);
        return NextResponse.json({
            error: 'Failed to justify absence',
            details: error.message
        }, { status: 500 });
    }
}

// PATCH - Admin reviews justification
export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || (session.user as any).role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
        }

        const adminId = (session.user as any).id;
        const { absenceId, approved, reviewNotes } = await req.json();

        if (!absenceId || approved === undefined) {
            return NextResponse.json({ error: 'absenceId and approved (true/false) are required' }, { status: 400 });
        }

        const absence = await prisma.absence.findUnique({
            where: { id: absenceId }
        });

        if (!absence) {
            return NextResponse.json({ error: 'Absence not found' }, { status: 404 });
        }

        // If approved, remove the absence (justification accepted)
        // If rejected, keep as REJECTED
        const updated = await prisma.absence.update({
            where: { id: absenceId },
            data: {
                status: approved ? 'APPROVED' : 'REJECTED',
                reviewedBy: adminId,
                reviewedAt: new Date(),
                reviewNotes: reviewNotes || null
            }
        });

        // If approved, optionally delete the absence record
        if (approved) {
            await prisma.absence.delete({
                where: { id: absenceId }
            });

            return NextResponse.json({
                success: true,
                message: 'Justificativa aprovada - Falta removida',
                action: 'REMOVED'
            });
        }

        return NextResponse.json({
            success: true,
            message: 'Justificativa rejeitada',
            absence: updated
        });

    } catch (error: any) {
        console.error('Review justification error:', error);
        return NextResponse.json({
            error: 'Failed to review justification',
            details: error.message
        }, { status: 500 });
    }
}
