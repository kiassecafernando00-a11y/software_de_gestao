
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const ids = ['cmkolqqui00064q0uwqwdwra1', 'cmks5fohm0014ipaawuuptgsj'];
    const users = await prisma.user.findMany({
        where: { id: { in: ids } },
        include: { payrollItems: true } // Check if they have history
    });
    console.log(JSON.stringify(users, null, 2));

    // Also check Admin
    const admin = await prisma.user.findUnique({
        where: { name: 'FERNANDO' },
        select: { id: true, name: true, isEmployee: true, role: true }
    });
    console.log("Admin Status:", admin);
}

main().finally(() => prisma.$disconnect());
