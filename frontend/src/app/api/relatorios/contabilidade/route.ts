/**
 * ACCOUNTING REPORTS ENDPOINT
 * Balanço, DRE, Diário Contábil
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
    validateDoubleEntry,
    generateBalanceSheet,
    generateIncomeStatement
} from '@/lib/agt/accounting';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const reportType = searchParams.get('type');
        const startDateStr = searchParams.get('startDate');
        const endDateStr = searchParams.get('endDate');

        switch (reportType) {
            case 'balance_sheet': {
                const date = endDateStr ? new Date(endDateStr) : new Date();
                const balanceSheet = await generateBalanceSheet(date);
                return NextResponse.json(balanceSheet);
            }

            case 'income_statement': {
                const now = new Date();
                const startDate = startDateStr ? new Date(startDateStr) : new Date(now.getFullYear(), 0, 1);
                const endDate = endDateStr ? new Date(endDateStr) : now;

                const incomeStatement = await generateIncomeStatement(startDate, endDate);
                return NextResponse.json(incomeStatement);
            }

            case 'validate': {
                const startDate = startDateStr ? new Date(startDateStr) : undefined;
                const endDate = endDateStr ? new Date(endDateStr) : undefined;

                const validation = await validateDoubleEntry(startDate, endDate);
                return NextResponse.json(validation);
            }

            default:
                return NextResponse.json({
                    message: 'Accounting Reports',
                    availableReports: [
                        'balance_sheet - Balanço Patrimonial (params: endDate?)',
                        'income_statement - DRE (params: startDate?, endDate?)',
                        'validate - Validar Dupla Entrada (params: startDate?, endDate?)'
                    ]
                });
        }
    } catch (error: any) {
        console.error('Accounting Reports Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
