import { prisma } from './prisma';

export async function generateStockAlerts(userId: string) {
    // 1. Check for Low Stock
    const lowStockProducts = await prisma.product.findMany({
        where: {
            stock: {
                lte: prisma.product.fields.minStock
            }
        }
    });

    let newAlertsCount = 0;

    for (const product of lowStockProducts) {
        // Check if an unread alert already exists for this product to avoid spam
        const existingAlert = await prisma.notification.findFirst({
            where: {
                userId,
                type: 'WARNING',
                title: 'Estoque Baixo',
                message: `O produto "${product.name}" atingiu o nível mínimo (${product.stock}).`,
                read: false
            }
        });

        if (!existingAlert) {
            await prisma.notification.create({
                data: {
                    userId,
                    type: 'WARNING',
                    title: 'Estoque Baixo',
                    message: `O produto "${product.name}" atingiu o nível mínimo (${product.stock}).`,
                    link: `/estoque?search=${product.code || product.name}`
                }
            });
            newAlertsCount++;
        }
    }

    return newAlertsCount;
}

export async function generateFinancialAlerts(userId: string) {
    // 2. Check for Overdue Invoices (Simple check)
    const today = new Date();
    const overdueInvoices = await prisma.invoice.findMany({
        where: {
            status: 'PROCESSED', // Assuming PROCESSED means unpaid but valid? actually usually 'DRAFT' -> 'PAID'. Let's assume 'ISSUED' or if status is not PAID and dueDate < now
            dueDate: {
                lt: today
            },
            NOT: {
                status: 'PAID'
            }
        }
    });

    let newAlertsCount = 0;

    if (overdueInvoices.length > 0) {
        // Create a summary alert instead of one per invoice to avoid noise
        const existingAlert = await prisma.notification.findFirst({
            where: {
                userId,
                type: 'ERROR',
                title: 'Faturas Vencidas',
                read: false
            }
        });

        if (!existingAlert) {
            await prisma.notification.create({
                data: {
                    userId,
                    type: 'ERROR',
                    title: 'Faturas Vencidas',
                    message: `Existem ${overdueInvoices.length} faturas vencidas que requerem atenção.`,
                    link: '/financeiro?filter=overdue'
                }
            });
            newAlertsCount++;
        }
    }

    return newAlertsCount;
}

export async function generateUserPendingAlerts(userId: string) {
    // 3. Check for Pending Users (Admin only)
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true }
    });

    if (user?.role !== 'ADMIN') return 0;

    const pendingCount = await prisma.user.count({
        where: { status: 'PENDING' }
    });

    let newAlertsCount = 0;

    if (pendingCount > 0) {
        const existingAlert = await prisma.notification.findFirst({
            where: {
                userId,
                type: 'INFO',
                title: 'Aprovações Pendentes',
                read: false
            }
        });

        if (!existingAlert) {
            await prisma.notification.create({
                data: {
                    userId,
                    type: 'INFO', // Or WARNING
                    title: 'Aprovações Pendentes',
                    message: `Existem ${pendingCount} novos utilizadores aguardando aprovação.`,
                    link: '/admin/users'
                }
            });
            newAlertsCount++;
        }
    }

    return newAlertsCount;
}

export async function checkAndGenerateAlerts(userId: string) {
    const stockAlerts = await generateStockAlerts(userId);
    const finAlerts = await generateFinancialAlerts(userId);
    const userAlerts = await generateUserPendingAlerts(userId);
    return { stock: stockAlerts, finance: finAlerts, users: userAlerts };
}
