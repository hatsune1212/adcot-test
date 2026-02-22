"use server";

import { AdcotResponse } from "../Response";
import { Prefecture } from "@prisma/client";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";
import {
  SalonReservationDetail,
  SalonReservationListItem,
} from "./types";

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
    where: {
      menuSet: {
        OR: [
          { mainMenu: { shopId } },
          { setMenu: { shopId } },
        ],
      },
    },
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
      shopId === row.menuSet.mainMenu.shopId
        ? "メイン予約"
        : shopId === row.menuSet.setMenu.shopId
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
      menuSet: {
        OR: [
          { mainMenu: { shopId } },
          { setMenu: { shopId } },
        ],
      },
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
    shopId === reserved.menuSet.mainMenu.shopId
      ? "メイン予約"
      : shopId === reserved.menuSet.setMenu.shopId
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
