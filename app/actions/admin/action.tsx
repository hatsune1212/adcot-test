"use server";

import { AdcotResponse } from "../Response";
import { hashPassword } from "@/utils/Hash";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { hasPermission } from "@/utils/authMiddleware";
import { Prisma, PrismaClient, ReservedStatus, Role } from "@prisma/client";
import type {
  ReservationDetail,
  ReservationListItem,
  ReservationSearchParams,
  ReservationsResult,
} from "@/types/reservation";

export const adminLogin = async (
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

  const prisma = new PrismaClient();
  const admin = await prisma.admin.findUnique({
    where: {
      email: email,
    },
  });
  if (!admin) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }
  if (!admin.available) {
    return {
      code: 404,
      data: null,
      message: "アカウントが停止されています。",
    };
  }
  const isPasswordValid =
    admin.password && (await bcrypt.compare(password, admin.password));
  if (!isPasswordValid) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }
  const payload = {
    userId: admin.id,
    role: admin.role,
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
    sameSite: "strict",
    secure: true,
    httpOnly: true,
    expires: new Date().getTime() + 60 * 60 * 1000,
  });
  cookieStore.set({
    name: "refreshToken",
    value: refreshToken,
    sameSite: "strict",
    secure: true,
    httpOnly: true,
    expires: new Date().getTime() + 60 * 60 * 30 * 1000,
  });
  return {
    code: 200,
    data: null,
    message: null,
  };
};

const PAGE_SIZE_DEFAULT = 30;

function toDisplayId(id: number): string {
  return "R" + String(id).padStart(6, "0");
}

function reservedToListItem(
  r: {
    id: number;
    shopId: number;
    menuSetId: number;
    reserveStartAt: Date;
    reserveEndAt: Date;
    status: ReservedStatus;
    price: number;
  },
  shopName: string | null,
  mainMenuTitle: string | null,
  setMenuTitle: string | null,
): ReservationListItem {
  const durationMin = Math.round(
    (r.reserveEndAt.getTime() - r.reserveStartAt.getTime()) / (60 * 1000),
  );
  const menuName = [mainMenuTitle, setMenuTitle].filter(Boolean).join(" ＋ ") || "—";
  return {
    id: r.id,
    displayId: toDisplayId(r.id),
    type: "セット予約",
    salonName: shopName ?? "—",
    customerName: "—",
    menuName,
    startAt: r.reserveStartAt,
    endAt: r.reserveEndAt,
    durationMin,
    status: r.status,
    price: r.price,
    canceled: r.status === ReservedStatus.canceled,
  };
}

export const reservations = async (
  params: ReservationSearchParams = {},
): Promise<AdcotResponse<ReservationsResult | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  const prisma = new PrismaClient();
  try {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? PAGE_SIZE_DEFAULT;

    const where: Prisma.ReservedWhereInput = {};
    const dateCond: { gte?: Date; lt?: Date } = {};
    if (params.reserveFrom != null && params.reserveFrom !== "") {
      dateCond.gte = new Date(params.reserveFrom);
    }
    if (params.reserveTo != null && params.reserveTo !== "") {
      dateCond.lt = new Date(params.reserveTo);
    }
    if (Object.keys(dateCond).length > 0) {
      where.reserveStartAt = dateCond;
    }
    if (params.shopId != null) {
      where.shopId = params.shopId;
    }
    if (params.id != null && params.id !== "") {
      const num = parseInt(params.id.replace(/\D/g, ""), 10);
      if (!Number.isNaN(num)) where.id = num;
    }
    if (params.salonName != null && params.salonName !== "") {
      const shopsWithName = await prisma.shop.findMany({
        where: { name: { contains: params.salonName } },
        select: { id: true },
      });
      where.shopId = { in: shopsWithName.map((s) => s.id) };
    }
    if (params.menuName != null && params.menuName !== "") {
      const menusWithTitle = await prisma.menu.findMany({
        where: { title: { contains: params.menuName } },
        select: { id: true },
      });
      const menuIds = menusWithTitle.map((m) => m.id);
      const menuSetsWithMenu = await prisma.menuSet.findMany({
        where: {
          OR: [
            { mainMenuId: { in: menuIds } },
            { setMenuId: { in: menuIds } },
          ],
        },
        select: { id: true },
      });
      where.menuSetId = { in: menuSetsWithMenu.map((ms) => ms.id) };
    }

    const [list, total] = await Promise.all([
      prisma.reserved.findMany({
        where,
        orderBy: { reserveStartAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.reserved.count({ where }),
    ]);

    if (list.length === 0) {
      return {
        code: 200,
        data: { list: [], total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
        message: null,
      };
    }

    const shopIds = [...new Set(list.map((r) => r.shopId))];
    const menuSetIds = [...new Set(list.map((r) => r.menuSetId))];
    const [shops, menuSets] = await Promise.all([
      prisma.shop.findMany({ where: { id: { in: shopIds } } }),
      prisma.menuSet.findMany({ where: { id: { in: menuSetIds } } }),
    ]);
    const shopMap = new Map(shops.map((s) => [s.id, s.name]));
    const menuIdSet = new Set<number>();
    for (const ms of menuSets) {
      menuIdSet.add(ms.mainMenuId);
      menuIdSet.add(ms.setMenuId);
    }
    const menus = await prisma.menu.findMany({
      where: { id: { in: [...menuIdSet] } },
    });
    const menuMap = new Map(menus.map((m) => [m.id, m.title ?? null]));
    const menuSetMap = new Map(
      menuSets.map((ms) => [
        ms.id,
        {
          mainTitle: menuMap.get(ms.mainMenuId) ?? null,
          setTitle: menuMap.get(ms.setMenuId) ?? null,
        },
      ]),
    );

    const listMapped: ReservationListItem[] = list.map((r) => {
      const ms = menuSetMap.get(r.menuSetId);
      return reservedToListItem(
        r,
        shopMap.get(r.shopId) ?? null,
        ms?.mainTitle ?? null,
        ms?.setTitle ?? null,
      );
    });

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    return {
      code: 200,
      data: { list: listMapped, total, totalPages },
      message: null,
    };
  } catch (e) {
    console.error(e);
    return {
      code: 500,
      data: null,
      message: "予約一覧の取得に失敗しました。",
    };
  }
};

export const getReservationById = async (
  id: number,
): Promise<AdcotResponse<ReservationDetail | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  const prisma = new PrismaClient();
  try {
    const r = await prisma.reserved.findUnique({
      where: { id },
    });
    if (!r) {
      return { code: 404, data: null, message: "予約が見つかりません。" };
    }
    const [shop, menuSet] = await Promise.all([
      prisma.shop.findUnique({ where: { id: r.shopId } }),
      prisma.menuSet.findUnique({ where: { id: r.menuSetId } }),
    ]);
    let mainMenuTitle: string | null = null;
    let setMenuTitle: string | null = null;
    let mainMenuTime: number | null = null;
    let setMenuTime: number | null = null;
    if (menuSet) {
      const [mainMenu, setMenu] = await Promise.all([
        prisma.menu.findUnique({ where: { id: menuSet.mainMenuId } }),
        prisma.menu.findUnique({ where: { id: menuSet.setMenuId } }),
      ]);
      mainMenuTitle = mainMenu?.title ?? null;
      setMenuTitle = setMenu?.title ?? null;
      mainMenuTime = mainMenu?.time ?? null;
      setMenuTime = setMenu?.time ?? null;
    }
    const durationMin = Math.round(
      (r.reserveEndAt.getTime() - r.reserveStartAt.getTime()) / (60 * 1000),
    );
    const menuName = [mainMenuTitle, setMenuTitle].filter(Boolean).join(" ＋ ") || "—";
    const detail: ReservationDetail = {
      id: r.id,
      displayId: toDisplayId(r.id),
      type: "セット予約",
      salonName: shop?.name ?? "—",
      shopAddress: shop?.address ?? null,
      customerName: "—",
      tel: null,
      mainMenuName: mainMenuTitle,
      setMenuName: setMenuTitle,
      menuName,
      startAt: r.reserveStartAt,
      endAt: r.reserveEndAt,
      durationMin,
      mainMenuTimeMin: mainMenuTime,
      setMenuTimeMin: setMenuTime,
      price: r.price,
      status: r.status,
      canceled: r.status === ReservedStatus.canceled,
    };
    return { code: 200, data: detail, message: null };
  } catch (e) {
    console.error(e);
    return {
      code: 500,
      data: null,
      message: "予約詳細の取得に失敗しました。",
    };
  }
};
