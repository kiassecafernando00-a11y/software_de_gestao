
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("--- USERS (isEmployee: true) ---");
    const employees = await prisma.user.findMany({
        where: { isEmployee: true },
        select: { id: true, name: true, email: true, createdAt: true, jobTitle: true }
    });
    console.table(employees);

    console.log("\n--- PAYROLL ITEMS (Latest Payroll) ---");
    const lastPayroll = await prisma.payroll.findFirst({
        orderBy: { createdAt: 'desc' },
        include: { items: { include: { user: { select: { name: true } } } } }
    });

    if (lastPayroll) {
        console.log(`Payroll ID: ${lastPayroll.id} | Month: ${lastPayroll.month}/${lastPayroll.year}`);
        console.table(lastPayroll.items.map(i => ({
            id: i.id,
            userId: i.userId,
            userName: i.user.name,
            baseSalary: i.baseSalary
        })));
    } else {
        console.log("No payroll found.");
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
