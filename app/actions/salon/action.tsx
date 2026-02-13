"use server";

import { AdcotResponse } from "../Response";
import {
  PrismaClient,
  PaymentMethod,
  Prefecture,
  ReservedStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt, { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

const getAuthenticatedShopId = async (): Promise<number | null> => {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  if (!ACCESS_TOKEN_SECRET) {
    return null;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return null;
  }

  try {
    const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET) as JwtPayload & {
      shopId?: unknown;
    };
    const shopId =
      typeof decoded.shopId === "number"
        ? decoded.shopId
        : Number(decoded.shopId);
    if (!Number.isInteger(shopId) || shopId <= 0) {
      return null;
    }
    return shopId;
  } catch {
    return null;
  }
};

export type SalonReservationListItem = {
  id: number;
  type: string;
  customerName: string;
  menuName: string;
  startAt: string;
  durationMin: number;
  canceled: boolean;
  status: ReservedStatus;
};

export type SalonReservationDetail = {
  id: number;
  type: string;
  status: ReservedStatus;
  customerName: string;
  customerTel: string | null;
  startAt: string;
  endAt: string;
  durationMin: number;
  price: number;
  mainMenu: {
    salonName: string;
    address: string;
    menuName: string;
    durationMin: number | null;
    price: number | null;
  };
  setMenu: {
    salonName: string;
    address: string;
    menuName: string;
    durationMin: number | null;
    price: number | null;
  };
};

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

export const reservations = async (): Promise<
  AdcotResponse<SalonReservationListItem[]>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const rows = await prisma.reserved.findMany({
    where: { shopId },
    include: {
      user: true,
      menuSet: {
        include: {
          mainMenu: true,
          setMenu: true,
        },
      },
    },
    orderBy: {
      reserveStartAt: "desc",
    },
  });

  const items = rows.map((row) => {
    const customerName =
      `${row.user.familyName ?? ""}${row.user.firstName ?? ""}`.trim() ||
      row.user.email ||
      `user-${row.user.id}`;

    const menuName =
      row.menuSet.mainMenu.title ?? row.menuSet.setMenu.title ?? "未設定メニュー";

    const durationMin = Math.max(
      0,
      Math.round(
        (row.reserveEndAt.getTime() - row.reserveStartAt.getTime()) / 60000,
      ),
    );

    const type =
      row.shopId === row.menuSet.mainMenu.shopId
        ? "メイン予約"
        : row.shopId === row.menuSet.setMenu.shopId
          ? "セット予約"
          : "予約";

    return {
      id: row.id,
      type,
      customerName,
      menuName,
      startAt: row.reserveStartAt.toISOString(),
      durationMin,
      canceled: row.status === "canceled",
      status: row.status,
    };
  });

  return {
    code: 200,
    data: items,
    message: null,
  };
};

export const getSalonReservationDetail = async (
  reservationId: number,
): Promise<AdcotResponse<SalonReservationDetail>> => {
  if (!Number.isInteger(reservationId) || reservationId <= 0) {
    return {
      code: 400,
      data: null,
      message: "予約IDが不正です。",
    };
  }

  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const reserved = await prisma.reserved.findFirst({
    where: {
      id: reservationId,
      shopId,
    },
    include: {
      user: true,
      menuSet: {
        include: {
          mainMenu: {
            include: { shop: true },
          },
          setMenu: {
            include: { shop: true },
          },
        },
      },
    },
  });

  if (!reserved) {
    return {
      code: 404,
      data: null,
      message: "予約が見つかりません。",
    };
  }

  const customerName =
    `${reserved.user.familyName ?? ""}${reserved.user.firstName ?? ""}`.trim() ||
    reserved.user.email ||
    `user-${reserved.user.id}`;

  const durationMin = Math.max(
    0,
    Math.round(
      (reserved.reserveEndAt.getTime() - reserved.reserveStartAt.getTime()) /
        60000,
    ),
  );

  const type =
    reserved.shopId === reserved.menuSet.mainMenu.shopId
      ? "メイン予約"
      : reserved.shopId === reserved.menuSet.setMenu.shopId
        ? "セット予約"
        : "予約";

  const toAddress = (prefecture: Prefecture | null, address: string | null) =>
    `${prefecture ?? ""}${address ?? ""}`.trim() || "未設定";

  return {
    code: 200,
    data: {
      id: reserved.id,
      type,
      status: reserved.status,
      customerName,
      customerTel: reserved.user.tel,
      startAt: reserved.reserveStartAt.toISOString(),
      endAt: reserved.reserveEndAt.toISOString(),
      durationMin,
      price: reserved.price,
      mainMenu: {
        salonName: reserved.menuSet.mainMenu.shop.name ?? "未設定サロン",
        address: toAddress(
          reserved.menuSet.mainMenu.shop.prefecture,
          reserved.menuSet.mainMenu.shop.address,
        ),
        menuName: reserved.menuSet.mainMenu.title ?? "未設定メニュー",
        durationMin: reserved.menuSet.mainMenu.time,
        price: reserved.menuSet.mainMenu.price,
      },
      setMenu: {
        salonName: reserved.menuSet.setMenu.shop.name ?? "未設定サロン",
        address: toAddress(
          reserved.menuSet.setMenu.shop.prefecture,
          reserved.menuSet.setMenu.shop.address,
        ),
        menuName: reserved.menuSet.setMenu.title ?? "未設定メニュー",
        durationMin: reserved.menuSet.setMenu.time,
        price: reserved.menuSet.setMenu.price,
      },
    },
    message: null,
  };
};
