import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function GET() {
    try {
        // Fetch all data
        // Fetch all data
        const [
            users,
            clients,
            products,
            services,
            invoices,
            invoiceItems,
            transactions,
            settings
        ] = await Promise.all([
            prisma.user.findMany(),
            prisma.client.findMany(),
            prisma.product.findMany(),
            prisma.service.findMany(),
            prisma.invoice.findMany(),
            prisma.invoiceItem.findMany(),
            prisma.transaction.findMany(),
            prisma.systemConfig.findMany()
        ]);

        const backupData = {
            timestamp: new Date().toISOString(),
            data: {
                users,
                clients,
                products,
                services,
                invoices,
                invoiceItems,
                transactions,
                settings
            }
        };

        await logAudit('BACKUP', 'SYSTEM', 'Full system backup downloaded');

        return new NextResponse(JSON.stringify(backupData, null, 2), {
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename="backup_kiasoft_${new Date().toISOString().split('T')[0]}.json"`
            }
        });
    } catch (error) {
        console.error('Backup API Error:', error);
        return NextResponse.json(
            { error: 'Backup failed', details: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}
