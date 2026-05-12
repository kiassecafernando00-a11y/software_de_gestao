
import { NextResponse } from 'next/server';
import { generateSaftXml } from '@/lib/agt/saft';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // "2024-12"

    let start = new Date();
    let end = new Date();

    if (month) {
        const [y, m] = month.split('-');
        start = new Date(parseInt(y), parseInt(m) - 1, 1);
        end = new Date(parseInt(y), parseInt(m), 0, 23, 59, 59);
    } else {
        // Default to current month
        const now = new Date();
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }

    try {
        const xml = await generateSaftXml(start, end);

        // Return as file download
        return new NextResponse(xml, {
            headers: {
                'Content-Type': 'application/xml',
                'Content-Disposition': `attachment; filename="SAFT_AO_${start.getFullYear()}_${start.getMonth() + 1}.xml"`
            }
        });
    } catch (error) {
        console.error('SAF-T Generation Error:', error);
        return NextResponse.json({ error: 'Failed to generate SAF-T' }, { status: 500 });
    }
}
