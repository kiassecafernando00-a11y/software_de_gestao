
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Forcing color update...');

    const config = await prisma.systemConfig.findFirst();

    if (config) {
        const updated = await prisma.systemConfig.update({
            where: { id: config.id },
            data: {
                primaryColor: '#dc2626', // Force Red-600
                secondaryColor: '#16a34a' // Force Green-600
            }
        });
        console.log('Update successful:', updated);
    } else {
        console.log('No config found to update.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
