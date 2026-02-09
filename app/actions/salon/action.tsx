"use server";

import { AdcotResponse } from "../Response";
import { PrismaClient, PaymentMethod, Prefecture } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { hasPermission } from "@/utils/authMiddleware";

const prisma = new PrismaClient();

// login
export const salonLogin = async (
  email: string,
  password: string,
): Promise<AdcotResponse<never>> => {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

  if (!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET) {
    return {
      code: 500,
      data: null,
      message: "Internal Server Error.",
    };
  }

  const shop = await prisma.shop.findFirst({
    where: { email },
  });

  if (!shop || !shop.available) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }

  const isValid =
    shop.password && (await bcrypt.compare(password, shop.password));

  if (!isValid) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }

  const payload = {
    shopId: shop.id,
  };

  const accessToken = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
    expiresIn: 60 * 60,
  });

  const refreshToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    expiresIn: 60 * 60 * 24 * 30,
  });

  const cookieStore = await cookies();
  cookieStore.set({
    name: "accessToken",
    value: accessToken,
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    expires: new Date(Date.now() + 60 * 60 * 1000),
  });
  cookieStore.set({
    name: "refreshToken",
    value: refreshToken,
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    expires: new Date(Date.now() + 60 * 60 * 24 * 30 * 1000),
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};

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

// 検索条件とか
export const reservations = async () 
: Promise<AdcotResponse<never>> => {
  if (!(await hasPermission())) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  return {
    code: 200,
    data: null,
    message: null,
  };
};
