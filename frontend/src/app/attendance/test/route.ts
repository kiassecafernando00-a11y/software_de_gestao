import { NextRequest, NextResponse } from 'next/server';

// This route is COMPLETELY PUBLIC - No authentication required
export async function GET(req: NextRequest) {
    return NextResponse.json({
        success: true,
        message: 'Attendance scan page - No login required!',
        timestamp: new Date().toISOString()
    });
}
