import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { pin } = await req.json();

        if (!pin) {
            return new NextResponse('PIN required', { status: 400 });
        }

        const config = await prisma.systemConfig.findFirst();

        if (!config || !config.drawerPinEnabled) {
            // If PIN is not enabled, any PIN (or empty) is technically valid, or we shouldn't be calling this.
            // But let's assume if this is called, we expect a check.
            // If disabled, we return true to fail-open or false?
            // Logic: The UI should check 'drawerPinEnabled' first. If it calls this, it wants verification.
            return NextResponse.json({ valid: true });
        }

        if (config.drawerPin === pin) {
            return NextResponse.json({ valid: true });
        } else {
            return NextResponse.json({ valid: false }, { status: 401 });
        }

    } catch (error) {
        return new NextResponse('Internal Error', { status: 500 });
    }
}
