/**
 * AGT TAX REPORTS ENDPOINT
 * Provides fiscal reports required by AGT:
 * - IRT Monthly Report (Modelo 1)
 * - IVA Summary Report
 * - Annual Tax Summary
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateMonthlyIRTReport } from '@/lib/agt/irt';
import { aggregateIVAByRate } from '@/lib/agt/iva';

/**
 * GET /api/agt/reports
 * Query params:
 * - type: irt_monthly | iva_summary | annual_summary
 * - month, year (for monthly reports)
 * - startDate, endDate (for period reports)
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const reportType = searchParams.get('type');
        const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
        const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

        switch (reportType) {
            case 'irt_monthly': {
                // IRT Monthly Report
                // Find payroll for the specified month
                const payroll = await prisma.payroll.findFirst({
                    where: { month, year },
                    include: {
                        items: {
                            include: {
                                user: {
                                    select: { name: true, nif: true }
                                }
                            }
                        }
                    }
                });

                if (!payroll) {
                    return NextResponse.json({
                        error: 'No payroll found for this period',
                        month,
                        year
                    }, { status: 404 });
                }

                // Prepare employee data
                const employeeData = payroll.items.map(item => ({
                    name: item.user.name,
                    nif: item.user.nif || 'N/A',
                    grossSalary: item.baseSalary + item.bonus
                }));

                const irtReport = generateMonthlyIRTReport(month - 1, year, employeeData);

                return NextResponse.json({
                    payrollId: payroll.id,
                    period: `${month}/${year}`,
                    paymentDueDate: irtReport.paymentDueDate.toISOString().split('T')[0],
                    summary: {
                        employeesCount: irtReport.employees.length,
                        totalGross: irtReport.totalGross,
                        totalIRT: irtReport.totalIRT
                    },
                    employees: irtReport.employees,
                    instructions: 'Pagamento até 15 do mês seguinte ao da retenção'
                });
            }

            case 'iva_summary': {
                // IVA Summary for a period
                const startDateStr = searchParams.get('startDate') || `${year}-${String(month).padStart(2, '0')}-01`;
                const endDateStr = searchParams.get('endDate') || `${year}-${String(month).padStart(2, '0')}-31`;

                const invoices = await prisma.invoice.findMany({
                    where: {
                        date: {
                            gte: new Date(startDateStr),
                            lte: new Date(endDateStr)
                        },
                        status: { not: 'CANCELLED' }
                    },
                    include: { items: true }
                });

                // Aggregate IVA by rate
                const allItems = invoices.flatMap(inv => inv.items.map(item => ({
                    taxRate: item.taxRate || 0,
                    taxBase: item.total - (item.taxAmount || 0),
                    taxAmount: item.taxAmount || 0,
                    total: item.total
                })));

                const ivaBreakdown = aggregateIVAByRate(allItems);

                return NextResponse.json({
                    period: `${startDateStr} - ${endDateStr}`,
                    invoicesCount: invoices.length,
                    breakdown: ivaBreakdown.map(b => ({
                        rate: `${b.taxRate}%`,
                        taxBase: b.taxBase,
                        taxAmount: b.taxAmount,
                        grossTotal: b.grossTotal
                    })),
                    totals: {
                        taxBase: ivaBreakdown.reduce((sum, b) => sum + b.taxBase, 0),
                        taxAmount: ivaBreakdown.reduce((sum, b) => sum + b.taxAmount, 0),
                        grossTotal: ivaBreakdown.reduce((sum, b) => sum + b.grossTotal, 0)
                    }
                });
            }

            case 'annual_summary': {
                // Annual Tax Summary (IRT + IVA)
                const annualYear = year;

                // IRT Annual
                const payrolls = await prisma.payroll.findMany({
                    where: { year: annualYear },
                    include: {
                        items: {
                            include: {
                                user: { select: { name: true, nif: true } }
                            }
                        }
                    }
                });

                const totalIRT = payrolls.reduce((sum, payroll) => {
                    const payrollIRT = payroll.items.reduce((empSum, item) => {
                        const employeeData = {
                            name: item.user.name,
                            nif: item.user.nif || 'N/A',
                            grossSalary: item.baseSalary + item.bonus
                        };
                        const monthlyReport = generateMonthlyIRTReport(payroll.month - 1, payroll.year, [employeeData]);
                        return empSum + monthlyReport.totalIRT;
                    }, 0);
                    return sum + payrollIRT;
                }, 0);

                // IVA Annual
                const yearStart = new Date(annualYear, 0, 1);
                const yearEnd = new Date(annualYear, 11, 31, 23, 59, 59);

                const annualInvoices = await prisma.invoice.findMany({
                    where: {
                        date: { gte: yearStart, lte: yearEnd },
                        status: { not: 'CANCELLED' }
                    }
                });

                const totalIVA = annualInvoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0);

                return NextResponse.json({
                    year: annualYear,
                    irt: {
                        payrollsProcessed: payrolls.length,
                        totalIRT: parseFloat(totalIRT.toFixed(2))
                    },
                    iva: {
                        invoicesIssued: annualInvoices.length,
                        totalIVA: parseFloat(totalIVA.toFixed(2))
                    },
                    totals: {
                        totalTaxes: parseFloat((totalIRT + totalIVA).toFixed(2))
                    }
                });
            }

            default:
                return NextResponse.json({
                    message: 'AGT Tax Reports',
                    availableReports: [
                        'irt_monthly - IRT Monthly Report (params: month, year)',
                        'iva_summary - IVA Summary (params: startDate, endDate OR month, year)',
                        'annual_summary - Annual Tax Summary (params: year)'
                    ]
                });
        }
    } catch (error: any) {
        console.error('AGT Reports Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
