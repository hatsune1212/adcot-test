"use server";

import { AdcotResponse } from "../Response";
import { PrismaClient } from "@prisma/client";
import { getAuthenticatedAdminId } from "@/utils/authMiddleware";
import { hashPassword } from "@/utils/Hash";
import type { AdminAccountDetail } from "@/types/admin/account";

const formatAdminId = (id: number) => `M${String(id).padStart(7, "0")}`;

export const getAdminAccount = async (): Promise<
  AdcotResponse<AdminAccountDetail>
> => {
  const adminId = await getAuthenticatedAdminId();
  if (!adminId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const prisma = new PrismaClient();
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
  });

  if (!admin) {
    return {
      code: 404,
      data: null,
      message: "管理者が見つかりません。",
    };
  }

  return {
    code: 200,
    data: {
      id: formatAdminId(admin.id),
      isActive: admin.available,
      name: admin.name ?? "",
      email: admin.email,
    },
    message: null,
  };
};

export const saveAdminAccount = async (data: {
  name: string;
  email: string;
  isActive: boolean;
  password?: string;
}): Promise<AdcotResponse<never>> => {
  const adminId = await getAuthenticatedAdminId();
  if (!adminId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const prisma = new PrismaClient();

  const existing = await prisma.admin.findFirst({
    where: {
      email: data.email,
      id: { not: adminId },
    },
  });
  if (existing) {
    return {
      code: 400,
      data: null,
      message: "このメールアドレスは既に他の管理者が使用しています。",
    };
  }

  const updateData: {
    name: string;
    email: string;
    available: boolean;
    password?: string;
  } = {
    name: data.name,
    email: data.email,
    available: data.isActive,
  };

  if (data.password && data.password.length > 0) {
    updateData.password = await hashPassword(data.password);
  }

  await prisma.admin.update({
    where: { id: adminId },
    data: updateData,
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};
