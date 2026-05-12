import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const sessionAuth = await getServerSession(authOptions);
        if (!sessionAuth) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const sessions = await prisma.cashSession.findMany({
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                startTime: 'desc'
            }
        });

        // Add calculated anomalies
        const enrichedSessions = sessions.map((s: any) => {
            const difference = s.endTime ? ((s.declaredTotal || 0) - (s.calculatedTotal || 0)) : 0;
            const anomaly = s.endTime ? difference !== 0 : false;

            return {
                ...s,
                operatorName: s.user?.name || 'Desconhecido',
                difference,
                hasAnomaly: anomaly
            };
        });

        return NextResponse.json(enrichedSessions);
    } catch (error: any) {
        console.error('Error fetching cash sessions:', error);
        return new NextResponse(error.message, { status: 500 });
    }
}
