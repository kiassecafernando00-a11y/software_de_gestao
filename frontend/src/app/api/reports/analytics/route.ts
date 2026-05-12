import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user as any).role === 'CASHIER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');

        const now = new Date();
        const startDate = startDateParam ? new Date(startDateParam) : new Date(now.getFullYear(), 0, 1);
        const endDate = endDateParam ? new Date(endDateParam) : new Date();
        endDate.setHours(23, 59, 59, 999);

        // 1. Fetch Paid Invoices with Relations
        const invoices = await prisma.invoice.findMany({
            where: {
                date: {
                    gte: startDate,
                    lte: endDate
                },
                status: 'PAID' // Only counting REAL sales
            },
            include: {
                client: true,
                user: true,
                items: {
                    include: {
                        product: true,
                        service: true
                    }
                }
            }
        });

        // 2. Fetch Expenses for Net Profit
        const expenses = await prisma.transaction.aggregate({
            where: {
                date: { gte: startDate, lte: endDate },
                type: 'EXPENSE',
                status: 'COMPLETED'
            },
            _sum: { amount: true }
        });
        const totalExpenses = expenses._sum.amount || 0;

        // 3. Process Data
        let totalRevenue = 0;
        let totalCost = 0;
        let totalTax = 0;

        const productStats: Record<string, { name: string; quantity: number; revenue: number }> = {};
        const serviceStats: Record<string, { name: string; quantity: number; revenue: number }> = {};
        const clientStats: Record<string, { name: string; count: number; total: number }> = {};
        const userStats: Record<string, { name: string; role: string; count: number; total: number }> = {};

        invoices.forEach(inv => {
            totalRevenue += inv.total;

            // Client Stats
            const clientName = inv.client?.name || inv.customerName || 'Cliente Anônimo';
            if (!clientStats[clientName]) clientStats[clientName] = { name: clientName, count: 0, total: 0 };
            clientStats[clientName].count++;
            clientStats[clientName].total += inv.total;

            // User Stats (Sales Rep)
            const userName = inv.user?.name || 'Sistema'; // Or 'Desconhecido'
            const userRole = inv.user?.role || 'N/A';
            if (!userStats[userName]) userStats[userName] = { name: userName, role: userRole, count: 0, total: 0 };
            userStats[userName].count++;
            userStats[userName].total += inv.total;

            // Items Processing (Products/Services, Cost, Tax)
            inv.items.forEach(item => {
                if (item.productId && item.product) {
                    // Product
                    const pName = item.product.name;
                    if (!productStats[pName]) productStats[pName] = { name: pName, quantity: 0, revenue: 0 };
                    productStats[pName].quantity += item.quantity;
                    productStats[pName].revenue += item.total;

                    // Cost Estimation
                    const cost = (item.product.costPrice || 0) * item.quantity;
                    totalCost += cost;

                    // Tax Estimation
                    const taxRate = item.product.taxRate || 0;
                    if (taxRate > 0) {
                        // Removing tax from total if inclusive? Or adding? 
                        // Usually software stores 'total' as final price. 
                        // If tax is 14%, Tax Amount = Total - (Total / 1.14)
                        const taxAmount = item.total - (item.total / (1 + (taxRate / 100)));
                        totalTax += taxAmount;
                    }

                } else if (item.serviceId && item.service) {
                    // Service
                    const sName = item.service.name;
                    if (!serviceStats[sName]) serviceStats[sName] = { name: sName, quantity: 0, revenue: 0 };
                    serviceStats[sName].quantity += item.quantity;
                    serviceStats[sName].revenue += item.total;

                    // Service Cost?
                    const cost = (item.service.costPrice || 0) * item.quantity;
                    totalCost += cost;

                    // Tax
                    const taxRate = item.service.taxRate || 0;
                    if (taxRate > 0) {
                        const taxAmount = item.total - (item.total / (1 + (taxRate / 100)));
                        totalTax += taxAmount;
                    }
                } else {
                    // Ad-hoc item (no product/service link)
                    // Cant est cost or tax easily without snapshot. Assume 0 cost.
                }
            });
        });

        const grossProfit = totalRevenue - totalCost;
        const netProfit = grossProfit - totalExpenses;

        // Sort and Limit Lists
        const topProducts = Object.values(productStats).sort((a, b) => b.quantity - a.quantity).slice(0, 10);
        const topServices = Object.values(serviceStats).sort((a, b) => b.quantity - a.quantity).slice(0, 10);
        const topClients = Object.values(clientStats).sort((a, b) => b.total - a.total).slice(0, 10);
        const topUsers = Object.values(userStats).sort((a, b) => b.total - a.total);

        return NextResponse.json({
            summary: {
                totalRevenue,
                totalCost,
                totalExpenses,
                totalTax,
                grossProfit,
                netProfit,
                margin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0
            },
            topProducts,
            topServices,
            topClients,
            topUsers
        });

    } catch (error) {
        console.error('Analytics Error:', error);
        return NextResponse.json({ error: 'Failed to generate analytics' }, { status: 500 });
    }
}
