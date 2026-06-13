import { PrismaClient, RoleName, ProductType } from ".prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    new Pool({
      connectionString: process.env.DATABASE_URL
    })
  )
});

async function main() {
  // Roles
  const roles: RoleName[] = ["CUSTOMER", "COUNTER", "COOK", "ADMIN", "SUPER_ADMIN"];
  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  // Branch
  const branch = await prisma.branch.upsert({
    where: { code: "MAIN" },
    update: {},
    create: {
      code: "MAIN",
      name: "Lavanya Pizza - Main Branch",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500001",
      isActive: true
    }
  });

  // Categories
  const pizzaCat = await prisma.category.upsert({
    where: { slug: "pizzas" },
    update: {},
    create: { name: "Pizzas", slug: "pizzas", isActive: true }
  });

  // Products
  const margherita = await prisma.product.upsert({
    where: { branchId_slug: { branchId: branch.id, slug: "margherita" } },
    update: {},
    create: {
      branchId: branch.id,
      categoryId: pizzaCat.id,
      type: ProductType.PIZZA,
      name: "Margherita Pizza",
      slug: "margherita",
      description: "Classic cheese pizza with rich tomato sauce.",
      price: "199.00",
      isVeg: true,
      isAvailable: true,
      isFeatured: true
    }
  });

  await prisma.inventory.upsert({
    where: { productId: margherita.id },
    update: { quantity: 100, lowStockAt: 10 },
    create: { branchId: branch.id, productId: margherita.id, quantity: 100, lowStockAt: 10 }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

