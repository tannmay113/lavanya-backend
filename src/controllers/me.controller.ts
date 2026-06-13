import type { RequestHandler } from "express";
import { prisma } from "../prisma/client";

export const getMe: RequestHandler = async (req, res) => {
  const userId = req.auth!.userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, phone: true, name: true, avatarUrl: true }
  });
  const roles = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true }
  });

  res.json({
    success: true,
    user,
    roles: roles.map((r) => r.role.name)
  });
};

