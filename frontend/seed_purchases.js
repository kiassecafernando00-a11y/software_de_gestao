
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding data...');

    // Create Suppliers
    const s1 = await prisma.supplier.create({
        data: { name: 'Mega Distribuidora SA', nif: '54123123', phone: '923456789', email: 'contato@mega.ao' }
    });
    const s2 = await prisma.supplier.create({
        data: { name: 'Importadora Global Lda', nif: '54987654', phone: '912345678' }
    });

    console.log('Suppliers created.');

    // Create Products
    await prisma.product.create({
        data: { name: 'Coca-Cola 330ml', price: 300, costPrice: 200, stock: 50, minStock: 10 }
    });
    await prisma.product.create({
        data: { name: 'Sumol Ananás', price: 300, costPrice: 200, stock: 40, minStock: 10 }
    });
    await prisma.product.create({
        data: { name: 'Arroz Tio João 1kg', price: 1200, costPrice: 900, stock: 100, minStock: 20 }
    });
    await prisma.product.create({
        data: { name: 'Óleo Soja 1L', price: 1500, costPrice: 1100, stock: 20, minStock: 5 }
    });

    console.log('Products created.');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
