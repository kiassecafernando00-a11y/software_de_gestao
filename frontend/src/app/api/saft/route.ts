import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateSaftXml } from '@/lib/agt/saft';

// GET /api/saft?year=2024&month=12 OR ?startDate=...&endDate=...
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);

        let startDate = new Date();
        let endDate = new Date();

        const year = searchParams.get('year');
        const month = searchParams.get('month');
        const start = searchParams.get('startDate');
        const end = searchParams.get('endDate');

        if (year && month) {
            startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
            endDate = new Date(parseInt(year), parseInt(month), 0); // Last day of month
        } else if (start && end) {
            startDate = new Date(start);
            endDate = new Date(end);
        } else {
            // Default to current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }

        // Fetch Company Config
        const config = await prisma.systemConfig.findFirst();
        if (!config) {
            return NextResponse.json({ error: 'System Config not found. Please configure company details.' }, { status: 400 });
        }

        const xmlContent = await generateSaftXml(startDate, endDate);

        // Create response with XML headers
        const filename = `SAFT_AO_${startDate.getFullYear()}_${startDate.getMonth() + 1}.xml`;

        return new NextResponse(xmlContent, {
            status: 200,
            headers: {
                'Content-Type': 'application/xml',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });

    } catch (error) {
        console.error('Error generating SAF-T:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
