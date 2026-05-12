
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // 1. Unmark FERNANDO as Employee
    try {
        await prisma.user.updateMany({
            where: { name: 'FERNANDO' },
            data: { isEmployee: false, employeeOnly: false }
        });
        console.log("✅ Fixed FERNANDO status.");
    } catch (e) {
        console.error("Error fixing FERNANDO:", e.message);
    }

    // 2. Delete the DUPLICATE Kiaseca (The newer one)
    // ID to keep: cmkolqqui00064q0uwqwdwra1 (Older)
    // ID to delete: cmks5fohm0014ipaawuuptgsj (Newer/Duplicate)
    const duplicateId = 'cmks5fohm0014ipaawuuptgsj';

    try {
        // First, check if it exists
        const dup = await prisma.user.findUnique({ where: { id: duplicateId } });
        if (dup) {
            // Delete related payroll items first to avoid constraint errors (if cascade isn't set perfectly)
            await prisma.payrollItem.deleteMany({ where: { userId: duplicateId } });
            await prisma.user.delete({ where: { id: duplicateId } });
            console.log("✅ Deleted duplicate user:", duplicateId);
        } else {
            console.log("Duplicate user not found (already deleted?)");
        }
    } catch (e) {
        console.error("Error deleting duplicate:", e.message);
    }

    console.log("Cleanup complete.");
}

main().finally(() => prisma.$disconnect());
