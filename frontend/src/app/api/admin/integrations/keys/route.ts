
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function GET(request: Request) {
    // Force rebuild: ApiKey check
    try {
        const keys = await prisma.apiKey.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                keyPrefix: true,
                status: true,
                permissions: true,
                createdAt: true,
                lastUsedAt: true
            }
        });
        return NextResponse.json(keys);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch keys' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { name, permissions } = await request.json();

        // Generate Key: sk_live_<32_hex_chars>
        const randomBytes = crypto.randomBytes(24).toString('hex');
        const key = `sk_live_${randomBytes}`;
        const keyPrefix = `sk_live_...${randomBytes.slice(-4)}`;

        // Hash it for storage
        const keyHash = crypto.createHash('sha256').update(key).digest('hex');

        const newKey = await prisma.apiKey.create({
            data: {
                name,
                keyPrefix,
                keyHash,
                permissions: permissions || "READ",
                status: "ACTIVE"
            }
        });

        // Return the FULL KEY only once
        return NextResponse.json({
            ...newKey,
            fullKey: key // Important: FE must display this immediately
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create key' }, { status: 500 });
    }
}
