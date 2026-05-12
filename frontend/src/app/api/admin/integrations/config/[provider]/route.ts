
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, props: { params: Promise<{ provider: string }> }) {
    try {
        const params = await props.params;
        const { provider } = params;
        const config = await prisma.integrationConfig.findUnique({
            where: { provider }
        });

        if (!config) {
            // Return default/empty config structure if not found, or 404? 
            // Better to return empty object to simplify FE logic
            return NextResponse.json({ config: {}, status: 'INACTIVE' });
        }

        return NextResponse.json({
            ...config,
            config: JSON.parse(config.config)
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch config' }, { status: 500 });
    }
}

export async function POST(request: Request, props: { params: Promise<{ provider: string }> }) {
    try {
        const params = await props.params;
        const { provider } = params;
        const body = await request.json();
        const { config, status } = body;

        const upserted = await prisma.integrationConfig.upsert({
            where: { provider },
            update: {
                config: JSON.stringify(config),
                status: status || 'ACTIVE'
            },
            create: {
                provider,
                config: JSON.stringify(config),
                status: status || 'ACTIVE'
            }
        });

        return NextResponse.json(upserted);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to save config' }, { status: 500 });
    }
}
