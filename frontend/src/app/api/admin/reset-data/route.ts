import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Assuming prisma client is exported from here
import { getServerSession } from "next-auth"; // Adjust import based on your auth setup
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user as any).role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // 1. Cooldown Check
        const config = await prisma.systemConfig.findFirst();
        if (config?.lastFactoryReset) {
            const daysSinceReset = (new Date().getTime() - new Date(config.lastFactoryReset).getTime()) / (1000 * 3600 * 24);
            if (daysSinceReset < 30) {
                const availableDate = new Date(config.lastFactoryReset);
                availableDate.setDate(availableDate.getDate() + 30);
                return NextResponse.json({
                    error: `Reset bloqueado por segurança.`,
                    details: `Disponível novamente em: ${availableDate.toLocaleDateString()}`
                }, { status: 403 });
            }
        }

        const body = await req.json();
        const { confirmation } = body;

        if (confirmation !== 'ZERAR DADOS') {
            return NextResponse.json({ error: "Confirmation mismatch" }, { status: 400 });
        }

        console.log("Starting Full Factory Reset...");

        // 2. Perform Data Deletion in a Transaction
        await prisma.$transaction(async (tx) => {
            // --- Delete Child Records First ---

            // Finance & Sales
            await tx.invoiceItem.deleteMany({});
            await tx.transaction.deleteMany({});
            await tx.invoiceCancellationRequest.deleteMany({});
            await tx.invoice.deleteMany({});

            // CRITICAL: Reset Series to prevent sequence mismatch or delete them
            await tx.documentSeries.deleteMany({});

            // Expenses
            await tx.expenseRequest.deleteMany({});
            await tx.expense.deleteMany({});

            // Sessions
            await tx.cashSession.deleteMany({});

            // Work Orders
            await tx.workOrderItem.deleteMany({});
            await tx.workOrder.deleteMany({});

            // Stock
            await tx.stockMovement.deleteMany({});

            // Accounting
            await tx.journalEntryLine.deleteMany({});
            await tx.journalEntry.deleteMany({});

            // Audit & Notifications
            await tx.auditLog.deleteMany({});
            await tx.notification.deleteMany({});

            // --- Reset Values ---
            await tx.product.updateMany({ data: { stock: 0 } });
            await tx.account.updateMany({ data: { balance: 0 } });

            // --- Full Wipe (Entities & Users) ---
            // If it's a "Factory Reset", we wipe everything including users to force re-setup
            await tx.supplier.deleteMany({});
            await tx.client.deleteMany({});

            // Delete ALL Users
            await tx.user.deleteMany({});

            // Update System Config specific fields but keep License
            await tx.systemConfig.updateMany({
                data: {
                    lastFactoryReset: new Date(),
                    // Optional: Reset company info? keeping it for now, can be manual
                }
            });
        });

        console.log("System Factory Reset Completed.");

        return NextResponse.json({ success: true, message: "System reset successfully" });
    } catch (error) {
        console.error("Error resetting system:", error);
        return NextResponse.json(
            { error: "Failed to reset system", details: String(error) },
            { status: 500 }
        );
    }
}
