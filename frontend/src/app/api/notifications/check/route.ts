import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkAndGenerateAlerts } from '@/lib/alerts';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || !session.user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Trigger the check
        const result = await checkAndGenerateAlerts(session.user.id);
        return NextResponse.json({ success: true, newAlerts: result });
    } catch (error) {
        console.error('Alert check failed', error);
        return NextResponse.json({ error: 'Check failed' }, { status: 500 });
    }
}
