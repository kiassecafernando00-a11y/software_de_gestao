
import { NextResponse } from 'next/server';

export async function GET() {
    // Avoid caching
    return NextResponse.json({
        activated: true,
        status: 'online',
        version: process.env.npm_package_version || '0.3.0'
    }, {
        headers: { 'Cache-Control': 'no-store' }
    });
}
