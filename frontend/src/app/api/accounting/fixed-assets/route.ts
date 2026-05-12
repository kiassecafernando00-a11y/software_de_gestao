import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    try {
        const assets = await prisma.fixedAsset.findMany({
            include: {
                depreciationLines: { orderBy: { period: 'desc' }, take: 1 }
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(assets);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar activos imobilizados' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const body = await request.json();
        const {
            code, name, description, category,
            purchaseDate, purchaseValue, usefulLife,
            residualValue = 0, depreciationMethod = 'LINEAR', branchId
        } = body;

        if (!name || !purchaseDate || !purchaseValue || !usefulLife) {
            return NextResponse.json({ error: 'Campos obrigatórios em falta.' }, { status: 400 });
        }

        const asset = await prisma.fixedAsset.create({
            data: {
                code,
                name,
                description,
                category,
                purchaseDate: new Date(purchaseDate),
                purchaseValue: Number(purchaseValue),
                usefulLife: Number(usefulLife),
                residualValue: Number(residualValue),
                currentValue: Number(purchaseValue),
                depreciationMethod,
                branchId: branchId || (session as any)?.user?.branchId,
            }
        });

        // Generate depreciation schedule
        const depreciableAmount = Number(purchaseValue) - Number(residualValue);
        const monthlyDepreciation = depreciableAmount / Number(usefulLife);
        let bookValue = Number(purchaseValue);
        const startDate = new Date(purchaseDate);

        const lines = Array.from({ length: Number(usefulLife) }, (_, i) => {
            const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
            const period = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const amount = Math.min(monthlyDepreciation, bookValue - Number(residualValue));
            bookValue = Math.max(bookValue - amount, Number(residualValue));
            return { fixedAssetId: asset.id, period, amount, bookValueEnd: bookValue };
        });

        await prisma.depreciationLine.createMany({ data: lines });

        await prisma.auditLog.create({
            data: {
                userId: (session as any)?.user?.id,
                action: 'CREATE',
                entity: 'FIXED_ASSET',
                entityId: asset.id,
                details: `Imobilizado: ${name} cadastrado (${usefulLife} meses de depreciação).`
            }
        });

        return NextResponse.json(asset, { status: 201 });
    } catch (error: any) {
        console.error('POST /fixed-assets error:', error);
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Código de activo já existe.' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Erro ao criar activo imobilizado' }, { status: 500 });
    }
}
