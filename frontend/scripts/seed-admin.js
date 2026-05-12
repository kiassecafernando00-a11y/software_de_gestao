const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding Default Admin...');

    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Check if admin exists first
    const existingAdmin = await prisma.user.findFirst({
        where: { email: 'admin@kiasoft.com' }
    });

    if (existingAdmin) {
        console.log('⚠️ Admin user already exists. Skipping creation.');
        return;
    }

    await prisma.user.create({
        data: {
            name: 'Administrador',
            email: 'admin@kiasoft.com',
            password: hashedPassword,
            role: 'ADMIN',
            status: 'ACTIVE'
        }
    });

    console.log('✅ Default Admin created:');
    console.log('   Email: admin@kiasoft.com');
    console.log('   Pass: admin123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding admin:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
