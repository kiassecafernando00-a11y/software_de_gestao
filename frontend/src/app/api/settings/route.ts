import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Cache de 5 Minutos em rotas GET se aplicável

export async function GET() {
    try {
        let config = await prisma.systemConfig.findFirst();

        if (!config) {
            config = await prisma.systemConfig.create({
                data: {
                    companyName: 'Minha Empresa (Demo)',
                    nif: '5001297724',
                    address: 'MUNICÍPIO DE VIANA, BAIRRO VILA SEDE',
                    phone: '+244 928 886 535 / 943 021 316',
                    email: 'geral@minhaempresa.com',
                    bankDetails: '10011748410001 (BCI)'
                }
            });
        }

        const response = NextResponse.json(config);

        // Cache Headers agressivos para contornar Fetch Storms do Provider
        response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

        return response;
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            companyName, nif, address, phone, email, bankDetails, logoUrl, primaryColor, secondaryColor,
            taxRegistrationNumber, commercialRegistryNumber, companyCapital, country, province, certificationNumber,
            smtpHost, smtpPort, smtpUser, smtpPass, smtpSecure, smtpFrom,
            drawerPin, drawerPinEnabled, drawerAutoOpen, localBackupPath
        } = body;

        // Update the first record, or create if doesn't exist (though GET handles creation)
        const first = await prisma.systemConfig.findFirst();

        const config = await prisma.systemConfig.upsert({
            where: { id: first?.id ?? "default_config_id" },
            update: {
                companyName, nif, address, phone, email, bankDetails, logoUrl, primaryColor, secondaryColor,
                taxRegistrationNumber, commercialRegistryNumber, companyCapital: parseFloat(companyCapital), country, province, certificationNumber,
                smtpHost, smtpPort: parseInt(smtpPort), smtpUser, smtpPass, smtpSecure: !!smtpSecure, smtpFrom,
                drawerPin, drawerPinEnabled: !!drawerPinEnabled, drawerAutoOpen: !!drawerAutoOpen, localBackupPath
            },
            create: {
                companyName, nif, address, phone, email, bankDetails, logoUrl, primaryColor, secondaryColor,
                taxRegistrationNumber, commercialRegistryNumber, companyCapital: parseFloat(companyCapital), country, province, certificationNumber,
                smtpHost, smtpPort: parseInt(smtpPort), smtpUser, smtpPass, smtpSecure: !!smtpSecure, smtpFrom,
                drawerPin, drawerPinEnabled: !!drawerPinEnabled, drawerAutoOpen: !!drawerAutoOpen, localBackupPath
            }
        });

        await logAudit('UPDATE', 'SETTINGS', 'System settings updated');

        return NextResponse.json(config);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}
