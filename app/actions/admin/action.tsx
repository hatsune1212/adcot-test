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

function toCustomerDisplayName(u: {
  id: number;
  familyName: string | null;
  firstName: string | null;
  email: string | null;
}): string {
  const name = `${u.familyName ?? ""}${u.firstName ?? ""}`.trim();
  return name || u.email || `user-${u.id}`;
}

function reservedToListItem(
  r: {
    id: number;
    shopId: number;
    menuSetId: number | null;
    reserveStartAt: Date;
    reserveEndAt: Date;
    status: ReservedStatus;
    price: number;
  },
  shopName: string | null,
  customerName: string | null,
  type: "メイン予約" | "セット予約",
  menuName: string,
): ReservationListItem {
  const durationMin = Math.round(
    (r.reserveEndAt.getTime() - r.reserveStartAt.getTime()) / (60 * 1000),
  );
  return {
    id: r.id,
    displayId: toDisplayId(r.id),
    type,
    salonName: shopName ?? "—",
    customerName: customerName ?? "—",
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
    const pageSize = PAGE_SIZE_DEFAULT;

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
    const menuSetIds = [...new Set(list.map((r) => r.menuSetId).filter((id): id is number => id != null))];
    const userIds = [...new Set(list.map((r) => r.userId))];
    const [shops, menuSets, users] = await Promise.all([
      prisma.shop.findMany({ where: { id: { in: shopIds } } }),
      prisma.menuSet.findMany({ where: { id: { in: menuSetIds } } }),
      prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, familyName: true, firstName: true, email: true },
      }),
    ]);
    const shopMap = new Map(shops.map((s) => [s.id, s.name]));
    const userMap = new Map(users.map((u) => [u.id, toCustomerDisplayName(u)]));
    const menuIdSet = new Set<number>();
    for (const ms of menuSets) {
      menuIdSet.add(ms.mainMenuId);
      menuIdSet.add(ms.setMenuId);
    }
    const menus = await prisma.menu.findMany({
      where: { id: { in: [...menuIdSet] } },
    });
    const menuMap = new Map(menus.map((m) => [m.id, m.title ?? null]));
    const menuShopIdMap = new Map(menus.map((m) => [m.id, m.shopId]));
    const menuSetMap = new Map(
      menuSets.map((ms) => [
        ms.id,
        {
          mainTitle: menuMap.get(ms.mainMenuId) ?? null,
          setTitle: menuMap.get(ms.setMenuId) ?? null,
          mainShopId: menuShopIdMap.get(ms.mainMenuId),
          setShopId: menuShopIdMap.get(ms.setMenuId),
        },
      ]),
    );

    const keyword = params.menuName?.trim() ?? "";

    const listMapped: ReservationListItem[] = list.flatMap((r) => {
      const shopName = shopMap.get(r.shopId) ?? null;
      const customerName = userMap.get(r.userId) ?? null;
      const ms = r.menuSetId != null ? menuSetMap.get(r.menuSetId) : undefined;
      const mainTitle = ms?.mainTitle ?? null;
      const setTitle = ms?.setTitle ?? null;

      // ① メニュー名未指定のとき: これまで通りメイン＋セット両方を出す
      if (keyword === "") {
        if (r.menuSetId == null) {
          return [reservedToListItem(r, shopName, customerName, "メイン予約", "—")];
        }
        const items: ReservationListItem[] = [];
        if (mainTitle) {
          items.push(
            reservedToListItem(r, shopName, customerName, "メイン予約", mainTitle),
          );
        }
        if (setTitle) {
          items.push(
            reservedToListItem(r, shopName, customerName, "セット予約", setTitle),
          );
        }
        if (items.length === 0) {
          items.push(
            reservedToListItem(r, shopName, customerName, "メイン予約", "—"),
          );
        }
        return items;
      }

      // ② メニュー名指定ありのとき: ヒットした側だけ行として返す
      const items: ReservationListItem[] = [];

      // メインメニュー名に keyword が含まれる場合だけメイン行を追加
      if (mainTitle && mainTitle.includes(keyword)) {
        items.push(
          reservedToListItem(r, shopName, customerName, "メイン予約", mainTitle),
        );
      }

      // セットメニュー名に keyword が含まれる場合だけセット行を追加
      if (setTitle && setTitle.includes(keyword)) {
        items.push(
          reservedToListItem(r, shopName, customerName, "セット予約", setTitle),
        );
      }

      // メイン・セットどちらもヒットしなければ、この予約からは行を出さない
      // （= 検索したメニュー名に完全一致する行だけが残る）
      return items;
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
    const [shop, menuSet, user] = await Promise.all([
      prisma.shop.findUnique({ where: { id: r.shopId } }),
      r.menuSetId != null
        ? prisma.menuSet.findUnique({ where: { id: r.menuSetId } })
        : Promise.resolve(null),
      prisma.user.findUnique({
        where: { id: r.userId },
        select: { familyName: true, firstName: true, email: true, tel: true },
      }),
    ]);
    const customerName = user ? toCustomerDisplayName({ ...user, id: r.userId }) : "—";
    let mainMenuTitle: string | null = null;
    let setMenuTitle: string | null = null;
    let mainMenuTime: number | null = null;
    let setMenuTime: number | null = null;
    let mainMenuShopId: number | undefined;
    let setMenuShopId: number | undefined;
    if (menuSet) {
      // セット予約: MenuSet からメイン／セット両方のメニューを取得
      const [mainMenu, setMenu] = await Promise.all([
        prisma.menu.findUnique({ where: { id: menuSet.mainMenuId } }),
        prisma.menu.findUnique({ where: { id: menuSet.setMenuId } }),
      ]);
      mainMenuTitle = mainMenu?.title ?? null;
      setMenuTitle = setMenu?.title ?? null;
      mainMenuTime = mainMenu?.time ?? null;
      setMenuTime = setMenu?.time ?? null;
      mainMenuShopId = mainMenu?.shopId;
      setMenuShopId = setMenu?.shopId;
    } else if ((r as any).menuId != null) {
      // メイン単品予約: Reserved.menuId からメインメニューのみ取得
      const mainMenu = await prisma.menu.findUnique({
        where: { id: (r as any).menuId as number },
      });
      mainMenuTitle = mainMenu?.title ?? null;
      mainMenuTime = mainMenu?.time ?? null;
    }
    const reservationType: "メイン予約" | "セット予約" =
      r.menuSetId == null ? "メイン予約" : r.shopId === mainMenuShopId ? "メイン予約" : "セット予約";
    const durationMin = Math.round(
      (r.reserveEndAt.getTime() - r.reserveStartAt.getTime()) / (60 * 1000),
    );
    const menuName = [mainMenuTitle, setMenuTitle].filter(Boolean).join(" ＋ ") || "—";
    const detail: ReservationDetail = {
      id: r.id,
      displayId: toDisplayId(r.id),
      type: reservationType,
      salonName: shop?.name ?? "—",
      shopAddress: shop?.address ?? null,
      customerName,
      tel: user?.tel ?? null,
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
