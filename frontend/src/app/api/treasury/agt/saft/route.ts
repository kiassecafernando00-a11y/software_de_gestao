import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSAFT } from '@/utils/saft/generator';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { year, month } = await request.json();

        if (!year || !month) {
            return NextResponse.json({ error: 'Ano e Mês são obrigatórios' }, { status: 400 });
        }

        // Generate the XML string and History Log
        const { xml, record } = await generateSAFT(Number(year), Number(month), (session as any).user.id);

        // Return as downloadable file response
        const headers = new Headers();
        headers.set('Content-Type', 'application/xml');
        headers.set('Content-Disposition', `attachment; filename="SAFT_${year}_${month}_PROD.xml"`);

        return new NextResponse(xml, { status: 200, headers });
    } catch (error: any) {
        console.error('Error generating SAFT AO:', error);
        return new NextResponse(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
