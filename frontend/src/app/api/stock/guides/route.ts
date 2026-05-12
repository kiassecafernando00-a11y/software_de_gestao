
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { signTransportGuide } from '@/lib/agt/guides';
import { logAudit } from '@/lib/audit';

export async function GET(request: Request) {
    try {
        const guides = await prisma.transportGuide.findMany({
            include: {
                originWarehouse: true,
                destinationWarehouse: true,
                invoice: {
                    include: { client: true }
                }
            },
            orderBy: { date: 'desc' }
        });
        return NextResponse.json(guides);
    } catch (error) {
        return NextResponse.json({ error: 'Erro ao buscar guias de transporte' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        const body = await request.json();
        const {
            type, // GT (Transporte), GD (Devolução)
            originWarehouseId,
            destinationWarehouseId,
            invoiceId,
            driverName,
            driverNif,
            vehiclePlate,
            notes
        } = body;

        const docType = type || 'GT';
        const year = new Date().getFullYear().toString();

        const result = await prisma.$transaction(async (tx) => {
            // 1. Get or Create Series for GT
            let series = await tx.documentSeries.findUnique({
                where: {
                    code_documentType: { code: year, documentType: docType }
                }
            });

            if (!series) {
                series = await tx.documentSeries.create({
                    data: {
                        code: year,
                        documentType: docType,
                        currentSequence: 0,
                        isDefault: true,
                        isOpen: true
                    }
                });
            }

            // 2. Sequence and Numbering
            const nextSequence = series.currentSequence + 1;
            const guideNo = `${docType} ${series.code}/${nextSequence}`;

            // 3. Previous Hash
            const lastGuide = await tx.transportGuide.findFirst({
                where: { branchId: user.branchId }, // Optional: separate by branch if needed
                orderBy: { guideNo: 'desc' }
            });
            const previousHash = lastGuide?.hash || '';

            // 4. Sign Guide
            const now = new Date();
            const { hash, keyVersion } = signTransportGuide({
                guideDate: now,
                systemEntryDate: now,
                guideNo: guideNo,
                previousHash: previousHash
            });

            // 5. Create Guide
            const guide = await tx.transportGuide.create({
                data: {
                    guideNo,
                    type: docType,
                    status: 'ISSUED',
                    date: now,
                    hash,
                    hashControl: `${keyVersion}-${series.id}`,
                    previousHash,
                    certificateNumber: "000/AGT/2025", // Placeholder
                    originWarehouseId,
                    destinationWarehouseId,
                    invoiceId: invoiceId ? parseInt(invoiceId) : null,
                    driverName,
                    driverNif,
                    vehiclePlate,
                    notes,
                    branchId: user.branchId
                }
            });

            // 6. Update Series
            await tx.documentSeries.update({
                where: { id: series.id },
                data: { currentSequence: nextSequence }
            });

            return guide;
        });

        await logAudit(
            'CREATE',
            'TRANSPORT_GUIDE',
            `Guia ${result.guideNo} emitida para veículo ${vehiclePlate}`,
            result.id,
            user.id
        );

        return NextResponse.json(result);
    } catch (error: any) {
        console.error("API ERROR (Guides):", error);
        return NextResponse.json({ error: error.message || 'Erro ao processar guia' }, { status: 500 });
    }
}
