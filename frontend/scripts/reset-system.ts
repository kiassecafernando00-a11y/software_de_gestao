
import { prisma } from '../src/lib/prisma';

async function main() {
    console.log('⚠️  STARTING FULL SYSTEM RESET...');

    try {
        // Delete in order of dependencies (child first, then parent)

        // --- HR Module (Dependent on User) ---
        console.log('Deleting HR Data...');
        await prisma.absence.deleteMany({});
        await prisma.performanceReview.deleteMany({}); // Covers reviewsGiven and reviewsReceived
        await prisma.timeEntry.deleteMany({});
        await prisma.shiftAssignment.deleteMany({});
        await prisma.benefitAssignment.deleteMany({});
        await prisma.salaryAdjustment.deleteMany({});
        await prisma.trainingEnrollment.deleteMany({});
        await prisma.skillMatrix.deleteMany({});
        await prisma.evaluation.deleteMany({}); // Covers evaluationsGiven and evaluationsReceived
        await prisma.goal.deleteMany({});
        await prisma.employeeRequest.deleteMany({});
        await prisma.employeeDocument.deleteMany({});

        // --- Payroll Module (Dependent on User) ---
        console.log('Deleting Payroll Data...');
        await prisma.payrollItem.deleteMany({}); // Deleted first as it depends on Payroll
        await prisma.payroll.deleteMany({});

        // --- Sales & Finance (Dependent on User/Client) ---
        console.log('Deleting Sales/Finance Data...');
        await prisma.installment.deleteMany({});
        await prisma.invoiceItem.deleteMany({});
        await prisma.transaction.deleteMany({}); // Depends on Invoice, Expense, User
        await prisma.invoiceCancellationRequest.deleteMany({});
        await prisma.invoice.deleteMany({}); // Depends on Client, User, Session

        await prisma.workOrderItem.deleteMany({});
        await prisma.workOrder.deleteMany({});

        await prisma.expenseRequest.deleteMany({});

        await prisma.expense.deleteMany({}); // Depends on Supplier

        // --- Inventory / Purchasing ---
        console.log('Deleting Inventory/Purchase Data...');
        await prisma.purchaseItem.deleteMany({});
        await prisma.purchase.deleteMany({});
        await prisma.stockMovement.deleteMany({});
        await prisma.product.deleteMany({});
        await prisma.service.deleteMany({});

        // --- System / Logs ---
        console.log('Deleting System Logs...');
        await prisma.notification.deleteMany({});
        await prisma.auditLog.deleteMany({});
        await prisma.sAFTHistory.deleteMany({}); // User relation
        await prisma.cashSession.deleteMany({}); // User relation

        // --- Core Entities ---
        console.log('Deleting Core Entities...');
        await prisma.loan.deleteMany({}); // Relations to User and Client
        await prisma.client.deleteMany({});
        await prisma.supplier.deleteMany({});

        // --- Accounting ---
        console.log('Deleting Accounting...');
        await prisma.journalEntryLine.deleteMany({});
        await prisma.journalEntry.deleteMany({});
        await prisma.account.deleteMany({ where: { isSystem: false } });

        // --- Config / Security ---
        await prisma.apiKey.deleteMany({});
        await prisma.integrationConfig.deleteMany({});
        await prisma.documentSeries.deleteMany({ where: { isDefault: false } }); // Keep default series? Or delete all? Delete all for factory reset.
        await prisma.documentSeries.deleteMany({});

        // Finally, Users
        console.log('Deleting Users...');
        await prisma.user.deleteMany({});

        // We DO NOT delete SystemConfig to preserve License, BUT we clear branding
        console.log('Resetting SystemConfig (Company Data)...');
        // We update the first config found (assuming singleton)
        const config = await prisma.systemConfig.findFirst();
        if (config) {
            await prisma.systemConfig.update({
                where: { id: config.id },
                data: {
                    companyName: 'Minha Empresa',
                    nif: null,
                    email: null,
                    phone: null,
                    address: null,
                    logoUrl: null,
                    bankDetails: null,
                    primaryColor: '#2563eb', // Default blue
                    secondaryColor: '#f59e0b', // Default amber
                    taxRegistrationNumber: null,
                    commercialRegistryNumber: null,
                    companyCapital: null,
                    province: null,
                    certificationNumber: null,
                    // DO NOT RESET: activationKey, licenseExpiresAt
                }
            });
        }

        console.log('✅ SYSTEM RESET COMPLETE. Branding cleared. License preserved.');

    } catch (e) {
        console.error('❌ Error resetting system:', e);
        process.exit(1);
    }
}

main();
