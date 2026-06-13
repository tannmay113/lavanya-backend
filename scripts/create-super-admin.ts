import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, RoleName } from ".prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    new Pool({
      connectionString: process.env.DATABASE_URL
    })
  )
});

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

async function ensureRole(name: RoleName) {
  return prisma.role.upsert({
    where: { name },
    update: {},
    create: { name }
  });
}

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim() || undefined;
  const phone = process.env.SUPER_ADMIN_PHONE?.trim() || undefined;
  const name = process.env.SUPER_ADMIN_NAME?.trim() || "Super Admin";
  const password = required("SUPER_ADMIN_PASSWORD");
  const branchCode = process.env.SUPER_ADMIN_BRANCH_CODE?.trim() || "MAIN";

  if (!email && !phone) {
    throw new Error("Provide at least one identifier: SUPER_ADMIN_EMAIL or SUPER_ADMIN_PHONE");
  }

  const superAdminRole = await ensureRole(RoleName.SUPER_ADMIN);

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: email ? { email } : { phone: phone! },
    update: {
      name,
      passwordHash,
      isActive: true
    },
    create: {
      email,
      phone,
      name,
      passwordHash,
      isActive: true
    }
  });

  // Ensure branch exists (minimal fields)
  const branch = await prisma.branch.upsert({
    where: { code: branchCode },
    update: { isActive: true },
    create: { code: branchCode, name: `Lavanya Pizza - ${branchCode}`, isActive: true }
  });

  // Ensure role assignment
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: superAdminRole.id } },
    update: {},
    create: { userId: user.id, roleId: superAdminRole.id }
  });

  // Optional: create staff profile for admin dashboards/panels
  await prisma.staffProfile.upsert({
    where: { userId: user.id },
    update: { branchId: branch.id, isActive: true },
    create: { userId: user.id, branchId: branch.id, isActive: true }
  });

  console.log("✅ SUPER_ADMIN ready");
  console.log({
    userId: user.id,
    email: user.email,
    phone: user.phone,
    branchCode: branch.code,
    role: RoleName.SUPER_ADMIN
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error("❌ Failed to create SUPER_ADMIN");
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

