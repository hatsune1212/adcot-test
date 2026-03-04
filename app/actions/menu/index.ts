"use server";

import { AdcotResponse } from "../Response";
import { Prefecture, Prisma } from "@prisma/client";
import { prisma } from "../salon/prisma";
import { getAuthenticatedShopId } from "../salon/auth";
import {
  SalonMenuDetail,
  SalonMenuListItem,
  SetMenuDetail,
  SetMenuListItem,
} from "../salon/types";

const normalizeTags = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((v) => String(v));
  if (typeof value === "string" && value.trim().length > 0) return [value];
  return [];
};

const formatDateYmd = (date: Date | null | undefined) => {
  if (!date) return "—";
  return date.toLocaleDateString("ja-JP");
};

const toStationText = (value: unknown) => {
  if (!value) return "未設定";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map((v) => String(v)).join(" / ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export const getSalonMenuList = async (): Promise<
  AdcotResponse<SalonMenuListItem[]>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const menus = await prisma.menu.findMany({
    where: { shopId },
    orderBy: { id: "asc" },
  });

  return {
    code: 200,
    data: menus.map((m) => ({
      id: m.id,
      name: m.title ?? "未設定メニュー",
      period: formatDateYmd(m.date),
      createdAt: formatDateYmd(m.createdAt),
      isPublic: m.public,
    })),
    message: null,
  };
};

export const getSalonMenuDetail = async (
  menuId: number,
): Promise<AdcotResponse<SalonMenuDetail>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const menu = await prisma.menu.findFirst({
    where: { id: menuId, shopId },
    include: {
      mainMenuInSets: {
        include: {
          setMenu: {
            include: { shop: true },
          },
        },
      },
    },
  });

  if (!menu) {
    return {
      code: 404,
      data: null,
      message: "メニューが見つかりません。",
    };
  }

  return {
    code: 200,
    data: {
      id: menu.id,
      isPublic: menu.public,
      name: menu.title ?? "",
      price: menu.price,
      durationMin: menu.time,
      description: menu.description,
      notice: menu.precaution,
      tags: normalizeTags(menu.subCategory),
      picture: menu.picture ?? null,
      setMenus: menu.mainMenuInSets.map((s) => ({
        id: s.setMenu.id,
        salonName: s.setMenu.shop.name ?? "未設定サロン",
        menuName: s.setMenu.title ?? "未設定メニュー",
        price: s.setMenu.price,
      })),
    },
    message: null,
  };
};

export const saveSalonMenu = async (data: {
  id?: number;
  isPublic: boolean;
  name: string;
  price: number | null;
  durationMin: number | null;
  description: string | null;
  notice: string | null;
  tags: string[];
  setMenuIds: number[];
  picture?: string | null;
}): Promise<AdcotResponse<{ id: number }>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const setMenuIds = Array.from(new Set(data.setMenuIds));
  const setMenus = setMenuIds.length
    ? await prisma.menu.findMany({
        where: { id: { in: setMenuIds } },
        select: { id: true, price: true },
      })
    : [];

  const setMenuPriceMap = new Map<number, number | null>(
    setMenus.map((m) => [m.id, m.price]),
  );

  const menuData = {
    shopId,
    public: data.isPublic,
    available: true,
    title: data.name,
    description: data.description,
    precaution: data.notice,
    price: data.price,
    time: data.durationMin,
    picture: data.picture ?? null,
    subCategory: data.tags.length > 0 ? data.tags : Prisma.DbNull,
  };

  if (data.id) {
    const existing = await prisma.menu.findFirst({
      where: { id: data.id, shopId },
    });
    if (!existing) {
      return {
        code: 404,
        data: null,
        message: "メニューが見つかりません。",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.menu.update({
        where: { id: data.id },
        data: menuData,
      });
      await tx.menuSet.deleteMany({
        where: { mainMenuId: data.id },
      });
      if (setMenuIds.length > 0) {
        await tx.menuSet.createMany({
          data: setMenuIds.map((setMenuId) => {
            const price = setMenuPriceMap.get(setMenuId) ?? 0;
            return {
              shopId,
              mainMenuId: data.id!,
              setMenuId,
              price: price ?? 0,
              transferPrice: price ?? 0,
            };
          }),
        });
      }
    });

    return {
      code: 200,
      data: { id: data.id },
      message: null,
    };
  }

  const created = await prisma.$transaction(async (tx) => {
    const newMenu = await tx.menu.create({
      data: menuData,
    });

    if (setMenuIds.length > 0) {
      await tx.menuSet.createMany({
        data: setMenuIds.map((setMenuId) => {
          const price = setMenuPriceMap.get(setMenuId) ?? 0;
          return {
            shopId,
            mainMenuId: newMenu.id,
            setMenuId,
            price: price ?? 0,
            transferPrice: price ?? 0,
          };
        }),
      });
    }

    return newMenu;
  });

  return {
    code: 200,
    data: { id: created.id },
    message: null,
  };
};

export const deleteSalonMenu = async (
  menuId: number,
): Promise<AdcotResponse<never>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const existing = await prisma.menu.findFirst({
    where: { id: menuId, shopId },
  });
  if (!existing) {
    return {
      code: 404,
      data: null,
      message: "メニューが見つかりません。",
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.menuSet.deleteMany({
      where: {
        OR: [{ mainMenuId: menuId }, { setMenuId: menuId }],
      },
    });
    await tx.menu.delete({
      where: { id: menuId },
    });
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};

export const searchSetMenus = async (params: {
  prefecture?: string;
  salonName?: string;
  menuName?: string;
  minPrice?: number;
  maxPrice?: number;
  excludeMenuIds?: number[];
}): Promise<AdcotResponse<SetMenuListItem[]>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const menus = await prisma.menu.findMany({
    where: {
      shopId: { not: shopId },
      public: true,
      available: true,
      id: params.excludeMenuIds?.length
        ? { notIn: params.excludeMenuIds }
        : undefined,
      price: {
        gte: params.minPrice ?? undefined,
        lte: params.maxPrice ?? undefined,
      },
      title: params.menuName
        ? { contains: params.menuName }
        : undefined,
      shop: {
        prefecture: params.prefecture
          ? (params.prefecture as Prefecture)
          : undefined,
        name: params.salonName ? { contains: params.salonName } : undefined,
      },
    },
    include: {
      shop: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    code: 200,
    data: menus.map((m) => ({
      id: m.id,
      salonName: m.shop.name ?? "未設定サロン",
      prefecture: m.shop.prefecture ?? null,
      menuName: m.title ?? "未設定メニュー",
      price: m.price,
      period: formatDateYmd(m.date),
    })),
    message: null,
  };
};

export const getSetMenuDetail = async (
  menuId: number,
): Promise<AdcotResponse<SetMenuDetail>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const menu = await prisma.menu.findUnique({
    where: { id: menuId },
    include: { shop: true },
  });

  if (!menu) {
    return {
      code: 404,
      data: null,
      message: "メニューが見つかりません。",
    };
  }

  const address = `${menu.shop.prefecture ?? ""}${menu.shop.address ?? ""}`.trim();

  return {
    code: 200,
    data: {
      id: menu.id,
      salonName: menu.shop.name ?? "未設定サロン",
      address: address || "未設定",
      stations: toStationText(menu.shop.station),
      menuName: menu.title ?? "未設定メニュー",
      price: menu.price,
      durationMin: menu.time,
      description: menu.description,
      notice: menu.precaution,
      tags: normalizeTags(menu.subCategory),
      images: [],
    },
    message: null,
  };
};
