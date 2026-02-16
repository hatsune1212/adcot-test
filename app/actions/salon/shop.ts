"use server";

import { AdcotResponse } from "../Response";
import { PaymentMethod, Prefecture } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

// my salon
export const getMyShop = async (
  shopId: number,
): Promise<AdcotResponse<any>> => {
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
    data: shop,
    message: null,
  };
};

// update salon
export const updateShopProfile = async (
  shopId: number,
  data: {
    public?: boolean;
    category?: any;
    name?: string;
    description?: string;
    picture?: string;
    postCode?: string;
    prefecture?: Prefecture;
    address?: string;
    station?: any;
    tel?: string;
    paymentMethod?: PaymentMethod;
    equipment?: string;
    map?: string;
    precaution?: string;
  },
): Promise<AdcotResponse<never>> => {
  await prisma.shop.update({
    where: { id: shopId },
    data,
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};

// public
export const toggleShopPublic = async (
  shopId: number,
  isPublic: boolean,
): Promise<AdcotResponse<never>> => {
  await prisma.shop.update({
    where: { id: shopId },
    data: { public: isPublic },
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};

// update PW
export const updateShopPassword = async (
  shopId: number,
  newPassword: string,
): Promise<AdcotResponse<never>> => {
  const hashed = await bcrypt.hash(newPassword, 10);

  await prisma.shop.update({
    where: { id: shopId },
    data: { password: hashed },
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};

// list shops
export const getShopList = async (
  params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    available?: boolean;
    public?: boolean;
  } = {},
): Promise<
  AdcotResponse<{
    items: any[];
    total: number;
    page: number;
    pageSize: number;
  }>
> => {
  const page = Math.max(params.page ?? 1, 1);
  const pageSize = Math.min(Math.max(params.pageSize ?? 20, 1), 100);
  const keyword = params.keyword?.trim();

  const where = {
    ...(typeof params.available === "boolean"
      ? { available: params.available }
      : {}),
    ...(typeof params.public === "boolean" ? { public: params.public } : {}),
    ...(keyword
      ? {
          OR: [
            { name: { contains: keyword } },
            { email: { contains: keyword } },
            { description: { contains: keyword } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.shop.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.shop.count({ where }),
  ]);

  return {
    code: 200,
    data: { items, total, page, pageSize },
    message: null,
  };
};

// create shop
export const createShop = async (data: {
  public?: boolean;
  available?: boolean;
  email?: string;
  password?: string;
  category?: any;
  name?: string;
  description?: string;
  picture?: string;
  postCode?: string;
  prefecture?: Prefecture;
  address?: string;
  station?: any;
  tel?: string;
  paymentMethod?: PaymentMethod;
  equipment?: string;
  map?: string;
  precaution?: string;
  createdByAdminId?: number;
  adminMemo?: string;
}): Promise<AdcotResponse<any>> => {
  const hashed =
    typeof data.password === "string" && data.password.length > 0
      ? await bcrypt.hash(data.password, 10)
      : null;

  const shop = await prisma.shop.create({
    data: {
      ...data,
      password: hashed,
    },
  });

  return {
    code: 200,
    data: shop,
    message: null,
  };
};
