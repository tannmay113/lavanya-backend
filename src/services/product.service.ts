import { ProductType } from ".prisma/client";
import { prisma } from "../prisma/client";
import { getPagination } from "../utils/pagination";

export async function listProducts(query: {
  q?: string;
  categoryId?: string;
  branchId?: string;
  type?: ProductType;
  isVeg?: boolean;
  isAvailable?: boolean;
  featured?: boolean;
  page?: unknown;
  pageSize?: unknown;
}) {
  const { skip, take, page, pageSize } = getPagination(query);

  const where = {
    deletedAt: null as null,
    branchId: query.branchId,
    categoryId: query.categoryId,
    type: query.type,
    isVeg: query.isVeg,
    isAvailable: query.isAvailable,
    isFeatured: query.featured,
    AND: query.q
      ? [
          {
            OR: [
              { name: { contains: query.q, mode: "insensitive" as const } },
              { description: { contains: query.q, mode: "insensitive" as const } }
            ]
          }
        ]
      : undefined
  };

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip,
      take,
      include: { category: true }
    }),
    prisma.product.count({ where })
  ]);

  return {
    items,
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize)
  };
}

export async function createProduct(input: {
  branchId: string;
  categoryId?: string;
  type?: ProductType;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  price: string | number;
  compareAtPrice?: string | number;
  isVeg?: boolean;
  isAvailable?: boolean;
  isFeatured?: boolean;
}) {
  return prisma.product.create({
    data: {
      branchId: input.branchId,
      categoryId: input.categoryId,
      type: input.type ?? ProductType.PIZZA,
      name: input.name,
      slug: input.slug,
      description: input.description,
      imageUrl: input.imageUrl,
      price: String(input.price),
      compareAtPrice: input.compareAtPrice === undefined ? undefined : String(input.compareAtPrice),
      isVeg: input.isVeg ?? true,
      isAvailable: input.isAvailable ?? true,
      isFeatured: input.isFeatured ?? false
    }
  });
}

export async function updateProduct(id: string, input: Partial<{
  categoryId?: string;
  type?: ProductType;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  price: string | number;
  compareAtPrice?: string | number;
  isVeg: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
}>) {
  const data: any = { ...input };
  if (data.price !== undefined) data.price = String(data.price);
  if (data.compareAtPrice !== undefined) data.compareAtPrice = String(data.compareAtPrice);

  return prisma.product.update({
    where: { id },
    data
  });
}

export async function softDeleteProduct(id: string) {
  return prisma.product.update({
    where: { id },
    data: { deletedAt: new Date(), isAvailable: false }
  });
}

