import { prisma } from "../prisma/client";

export async function listBranches() {
  return prisma.branch.findMany({
    where: { deletedAt: null, isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      city: true,
      state: true,
      pincode: true
    }
  });
}

