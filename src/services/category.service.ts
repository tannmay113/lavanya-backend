import { prisma } from "../prisma/client";

export async function listCategories(branchId?: string) {
  // Branch-specific categories can be added later; for now categories are global
  return prisma.category.findMany({
    where: { deletedAt: null, isActive: true },
    orderBy: { name: "asc" }
  });
}

export async function createCategory(input: {
  name: string;
  slug: string;
  description?: string;
  isActive?: boolean;
}) {
  return prisma.category.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      isActive: input.isActive ?? true
    }
  });
}

export async function updateCategory(id: string, input: Partial<{ name: string; slug: string; description?: string; isActive: boolean }>) {
  return prisma.category.update({
    where: { id },
    data: input
  });
}

export async function softDeleteCategory(id: string) {
  return prisma.category.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false }
  });
}

