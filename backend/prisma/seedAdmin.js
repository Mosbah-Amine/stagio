require("dotenv").config({ override: true });
const bcrypt = require("bcryptjs");
const prisma = require("../src/utils/prisma");

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@stagio.com";
  const password = process.env.ADMIN_PASSWORD || "Admin@12345";
  const name = process.env.ADMIN_NAME || "System Admin";

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Ensure role is ADMIN for bootstrapped account
    if (existing.role !== "ADMIN") {
      await prisma.user.update({
        where: { email },
        data: { role: "ADMIN", name },
      });
      console.log(`✅ Updated existing user to ADMIN: ${email}`);
    } else {
      console.log(`ℹ️ Admin already exists: ${email}`);
    }

    const existingAdminProfile = await prisma.adminProfile.findUnique({
      where: { userId: existing.id },
    });

    if (!existingAdminProfile) {
      await prisma.adminProfile.create({
        data: { userId: existing.id },
      });
      console.log(`✅ Admin profile created for existing admin: ${email}`);
    }

    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const createdAdmin = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: "ADMIN",
      verified: true,
    },
  });

  await prisma.adminProfile.create({
    data: { userId: createdAdmin.id },
  });

  console.log("✅ Admin user created");
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
}

main()
  .catch((error) => {
    console.error("❌ Failed to seed admin:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
