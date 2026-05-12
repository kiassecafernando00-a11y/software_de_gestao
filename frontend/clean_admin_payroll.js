
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const admin = await prisma.user.findUnique({ where: { name: 'FERNANDO' } });
    if (admin) {
        const deleted = await prisma.payrollItem.deleteMany({
            where: { userId: admin.id }
        });
        console.log(`Removed ${deleted.count} payroll items for Admin (FERNANDO).`);
    }
}

main().finally(() => prisma.$disconnect());
