import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
    try {
        const purchases = await prisma.purchase.findMany({
            include: {
                supplier: true,
                items: true
            },
            orderBy: { date: 'desc' }
        });
        return NextResponse.json(purchases);
    } catch (error) {
        console.error("Error fetching purchases:", error);
        return NextResponse.json({ error: 'Failed to fetch purchases' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || !session.user.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const userId = session.user.id;

        const body = await req.json();
        const { supplierId, supplierName = 'Despesa Geral', items, date, notes, reference, skipStockUpdate } = body;

        if (!items || items.length === 0) {
            throw new Error('Adicione pelo menos um item à despesa.');
        }

        // Helper to parse date safely
        const parseDate = (d: any) => {
            if (!d) return new Date();
            const parsed = new Date(d);
            return isNaN(parsed.getTime()) ? new Date() : parsed;
        };

        const expenseDateObj = parseDate(date);
        const today = new Date();

        // Calculate total safely
        const total = items.reduce((acc: number, item: any) => {
            const qty = parseFloat(String(item.quantity || '0'));
            const cost = parseFloat(String(item.unitCost || '0'));
            const itemTotal = item.total ? parseFloat(String(item.total)) : (qty * cost);
            return acc + (isNaN(itemTotal) ? 0 : itemTotal);
        }, 0);

        // Check for Active Cash Session OR Retroactive Session
        let activeSession = null;
        let targetSessionId = null;

        const isBackdated = date && (
            expenseDateObj.getDate() !== today.getDate() ||
            expenseDateObj.getMonth() !== today.getMonth() ||
            expenseDateObj.getFullYear() !== today.getFullYear()
        );

        if (isBackdated) {
            // 1. Find existing session for that day
            const startOfDay = new Date(expenseDateObj); startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(expenseDateObj); endOfDay.setHours(23, 59, 59, 999);

            const pastSession = await prisma.cashSession.findFirst({
                where: {
                    userId: userId,
                    startTime: { gte: startOfDay, lte: endOfDay }
                }
            });

            if (pastSession) {
                targetSessionId = pastSession.id;
                activeSession = pastSession;
            } else {
                // 2. Create Retroactive CLOSED Session
                const newSession = await prisma.cashSession.create({
                    data: {
                        userId: userId,
                        status: 'CLOSED',
                        startTime: expenseDateObj,
                        endTime: expenseDateObj,
                        initialAmount: 0
                    }
                });
                targetSessionId = newSession.id;
                activeSession = newSession;
            }
        } else {
            activeSession = await prisma.cashSession.findFirst({
                where: {
                    userId: userId,
                    status: 'OPEN'
                }
            });
            if (activeSession) {
                targetSessionId = activeSession.id;
            }
        }

        // Use interactive transaction to ensure Purchase + Transaction + (Optional) Supplier creation happen together
        const result = await prisma.$transaction(async (tx) => {

            // 1. Find or Create Supplier
            let finalSupplierId = supplierId;
            if (!finalSupplierId && supplierName) {
                // Try finding by name first
                const existingSupplier = await tx.supplier.findFirst({
                    where: { name: { equals: supplierName } }
                });

                if (existingSupplier) {
                    finalSupplierId = existingSupplier.id;
                } else {
                    const newSupplier = await tx.supplier.create({
                        data: { name: supplierName }
                    });
                    finalSupplierId = newSupplier.id;
                }
            }

            // 2. Create Purchase
            const purchase = await tx.purchase.create({
                data: {
                    supplierId: finalSupplierId,
                    date: expenseDateObj,
                    total: total,
                    paidAmount: total, // Assume fully paid for "Despesa" context
                    status: 'RECEIVED',
                    reference: reference,
                    notes: notes,
                    items: {
                        create: items.map((item: any) => {
                            const q = parseInt(String(item.quantity || '1'));
                            const u = parseFloat(String(item.unitCost || '0'));
                            const t = item.total ? parseFloat(String(item.total)) : (q * u);

                            return {
                                productId: item.productId || null,
                                description: String(item.description || item.productName || 'Sem descrição'),
                                quantity: isNaN(q) ? 1 : q,
                                unitCost: isNaN(u) ? 0 : u,
                                total: isNaN(t) ? 0 : t,
                                category: item.category || null
                            };
                        })
                    }
                }
            });

            // 3. Create Transactions (Financial Record) - GROUPED BY CATEGORY
            // Logic: Group items by their 'category'. Create one transaction per category.
            // If "deductFromDrawer" is TRUE, we link to Session and use CASH.
            const { deductFromDrawer } = body;
            const shouldDeduct = deductFromDrawer === true && targetSessionId !== null;

            // Group Items by Category
            const groups: { [key: string]: { total: number, description: string, count: number } } = {};

            for (const item of items) {
                // Determine Category: Use item.category (from Frontend) OR fallback
                let cat = item.category || (supplierName === 'Despesa Geral' || notes?.startsWith('Despesas') ? 'Outros' : 'COMPRA_MATERIAL');

                // Sanitization
                if (!cat || cat === '') cat = 'Outros';

                if (!groups[cat]) {
                    groups[cat] = { total: 0, description: '', count: 0 };
                }

                const itemTotal = item.total ? parseFloat(String(item.total)) : (parseFloat(String(item.quantity || 0)) * parseFloat(String(item.unitCost || 0)));
                groups[cat].total += isNaN(itemTotal) ? 0 : itemTotal;
                groups[cat].count++;

                // Build description for this group (e.g. "Taxi, Bus")
                if (groups[cat].description.length < 100) {
                    const desc = item.description || item.productName || '';
                    if (desc) {
                        groups[cat].description += (groups[cat].description ? ', ' : '') + desc;
                    }
                }
            }

            // Create Transaction for each Group
            for (const [categoryName, groupData] of Object.entries(groups)) {
                if (groupData.total <= 0) continue; // Skip zero transactions

                await tx.transaction.create({
                    data: {
                        type: 'EXPENSE',
                        category: categoryName,
                        amount: groupData.total,
                        date: expenseDateObj,
                        description: `Compra: ${groupData.description.substring(0, 150)} (${supplierName})`,
                        paymentMethod: shouldDeduct ? 'CASH' : 'TRANSFER',
                        status: 'COMPLETED',
                        sessionId: shouldDeduct ? targetSessionId : null,
                        userId: userId,
                        purchaseId: purchase.id
                    }
                });
            }

            // 4. Update Stock (if not skipped)
            if (!skipStockUpdate) {
                for (const item of items) {
                    if (item.productId) {
                        const q = parseInt(String(item.quantity || '0'));
                        if (isNaN(q) || q <= 0) continue;

                        // Update Product Stock
                        await tx.product.update({
                            where: { id: item.productId },
                            data: { stock: { increment: q } }
                        });

                        // Log Movement
                        await tx.stockMovement.create({
                            data: {
                                productId: item.productId,
                                type: 'ENTRY',
                                quantity: q,
                                reason: `Compra #${purchase.id}`
                            }
                        });
                    }
                }
            }

            return purchase;
        });

        return NextResponse.json(result);
    } catch (error: any) {
        console.error("Error creating purchase:", error);
        return NextResponse.json({ error: error.message || 'Failed to create purchase' }, { status: 500 });
    }
}
