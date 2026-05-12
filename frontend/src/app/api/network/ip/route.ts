import { NextResponse } from 'next/server';
import os from 'os';

export async function GET() {
    try {
        const interfaces = os.networkInterfaces();
        const candidates: string[] = [];

        // Collect all valid IPv4 addresses
        for (const name of Object.keys(interfaces)) {
            const iface = interfaces[name];
            if (!iface) continue;

            for (const alias of iface) {
                // Skip internal and non-IPv4
                if (alias.family === 'IPv4' && !alias.internal) {
                    candidates.push(alias.address);
                }
            }
        }

        console.log('🌐 All detected IPs:', candidates);

        // Filter and prioritize
        let selectedIp = 'localhost';

        // 1. Filter out APIPA (169.254.x.x) - these are invalid for LAN
        const validIps = candidates.filter(ip => !ip.startsWith('169.254.'));

        if (validIps.length > 0) {
            // 2. Prioritize 192.168.x.x (Most common for Wi-Fi/LAN)
            const common = validIps.find(ip => ip.startsWith('192.168.'));
            if (common) {
                selectedIp = common;
            } else {
                // 3. Try 10.x.x.x or 172.x.x.x
                const secondary = validIps.find(ip => ip.startsWith('10.') || ip.startsWith('172.'));
                selectedIp = secondary || validIps[0];
            }
        }

        console.log('✅ Selected Network IP:', selectedIp);

        return NextResponse.json({
            ip: selectedIp,
            hostname: os.hostname(),
            all_candidates: candidates
        });

    } catch (error: any) {
        console.error('Error detecting network IP:', error);
        return NextResponse.json({
            error: 'Failed to detect IP',
            ip: 'localhost'
        }, { status: 500 });
    }
}
