
import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        machineId: 'SYSTEM-ACTIVATED-001',
        licenseType: 'UNLIMITED'
    });
}
