"use server";

import { AdcotResponse } from "../Response";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";
import { CATEGORY_TABS, type CategoryKey } from "@/shared/categories";
import type { SalonAccountDetail } from "./types";
import bcrypt from "bcryptjs";

const isCategoryKey = (value: string): value is CategoryKey =>
  CATEGORY_TABS.includes(value as CategoryKey);

const normalizeCategories = (value: unknown): CategoryKey[] => {
  if (Array.isArray(value)) {
    return value.map((v) => String(v)).filter(isCategoryKey);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return isCategoryKey(value) ? [value] : [];
  }
  return [];
};

const formatSalonId = (id: number) => `S${String(id).padStart(7, "0")}`;

export const getSalonAccount = async (): Promise<
  AdcotResponse<SalonAccountDetail>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
  });

  if (!shop) {
    return {
      code: 404,
      data: null,
      message: "Shop not found",
    };
  }

  return {
    code: 200,
    data: {
      id: formatSalonId(shop.id),
      name: shop.name ?? "",
      email: shop.email ?? "",
      phone: shop.tel ?? "",
      types: normalizeCategories(shop.category),
    },
    message: null,
  };
};

export const saveSalonAccount = async (data: {
  name: string;
  email: string;
  phone: string;
  types: CategoryKey[];
  password?: string;
}): Promise<AdcotResponse<never>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const updateData: {
    name?: string;
    email?: string;
    tel?: string;
    category?: any;
    password?: string;
  } = {
    name: data.name,
    email: data.email,
    tel: data.phone,
    category: data.types.length > 0 ? data.types : null,
  };

  if (data.password && data.password.length > 0) {
    updateData.password = await bcrypt.hash(data.password, 10);
  }

  await prisma.shop.update({
    where: { id: shopId },
    data: updateData,
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};
