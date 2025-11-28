import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create an admin user
  // Replace with your actual email
  const adminEmail = 'admin@example.com';
  
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { admin: true }, // Ensure admin status
    create: {
      email: adminEmail,
      name: 'Admin User',
      admin: true,
    },
  });

  console.log(`✅ Created/updated admin user: ${adminUser.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

