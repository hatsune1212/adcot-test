"use server";

import { AdcotResponse } from "../Response";
import { Prefecture } from "@prisma/client";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";
import {
  SalonReservationDetail,
  SalonReservationListItem,
} from "./types";
import { PREFECTURE_LABELS } from "@/shared/prefectures";

// 予約がメイン予約かセット予約か分類する関数
const resolveReservationTypeForShop = ({
  loginShopId,
  mainShopId,
  setShopId,
}: {
  loginShopId: number;
  mainShopId: number | null | undefined;
  setShopId: number | null | undefined;
}): "メイン予約" | "セット予約" | "予約" => {
  if (mainShopId != null && loginShopId === mainShopId) return "メイン予約";
  if (setShopId != null && loginShopId === setShopId) return "セット予約";
  return "予約";
};

// 予約一覧ページに表示する情報をDBから引っ張ってきて返す関数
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
  // reservedテーブル → setmenuテーブルのメインメニュー、セットメニュー参照、→ menuテーブルのshopID参照
  // menuのshopIDがログイン中のshopIDと一致していたらその予約を表示
  const rows = await prisma.reserved.findMany({
    where: {
      OR: [
        {
          menuSet: {
            OR: [
              { mainMenu: { shopId } },
              { setMenu: { shopId } },
            ],
          },
        },
        { snapshotMainShopId: shopId } as any,
        { snapshotSetShopId: shopId } as any,
      ],
    },
    // 予約に関連するユーザーデータ、メニューデータも取得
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
    const menuSet = row.menuSet;
    const mainSnapshotShopId = (row as any).snapshotMainShopId as
      | number
      | null
      | undefined;
    const setSnapshotShopId = (row as any).snapshotSetShopId as
      | number
      | null
      | undefined;
    const customerName =
      `${row.user.familyName ?? ""}${row.user.firstName ?? ""}`.trim() ||
      row.user.email ||
      `user-${row.user.id}`;
    // スナップショットカラムにデータが入っていない場合（今だけ？）
    const fallbackMenuName =
      menuSet?.mainMenu.title ?? menuSet?.setMenu.title ?? "未設定メニュー";
    const menuName =
      row.snapshotMainMenuName ??
      row.snapshotSetMenuName ??
      fallbackMenuName;

    const durationMin = Math.max(
      0,
      Math.round(
        (row.reserveEndAt.getTime() - row.reserveStartAt.getTime()) / 60000,
      ),
    );

    const type = resolveReservationTypeForShop({
      loginShopId: shopId,
      mainShopId: menuSet?.mainMenu.shopId ?? mainSnapshotShopId,
      setShopId: menuSet?.setMenu.shopId ?? setSnapshotShopId,
    });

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
// 詳細ページに必要なデータの取得
export const getSalonReservationDetail = async (
  reservationId: number,
): Promise<AdcotResponse<SalonReservationDetail>> => {
  // NaNなどの不正入力などを弾くために必要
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
  // ログインしているサロンの予約のみを表示するためにOR以下がある
  const reserved = await prisma.reserved.findFirst({
    where: {
      id: reservationId,
      OR: [
        {
          menuSet: {
            OR: [
              { mainMenu: { shopId } },
              { setMenu: { shopId } },
            ],
          },
        },
        { snapshotMainShopId: shopId } as any,
        { snapshotSetShopId: shopId } as any,
      ],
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

  const mainSnapshotShopId = (reserved as any).snapshotMainShopId as
    | number
    | null
    | undefined;
  const setSnapshotShopId = (reserved as any).snapshotSetShopId as
    | number
    | null
    | undefined;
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

  const type = resolveReservationTypeForShop({
    loginShopId: shopId,
    mainShopId: reserved.menuSet?.mainMenu.shopId ?? mainSnapshotShopId,
    setShopId: reserved.menuSet?.setMenu.shopId ?? setSnapshotShopId,
  });

  const toAddress = (prefecture: Prefecture | null, address: string | null) =>
    `${prefecture ? PREFECTURE_LABELS[prefecture] : ""}${address ?? ""}`.trim() || "未設定";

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
        salonName:
          reserved.snapshotMainSalonName ??
          reserved.menuSet?.mainMenu.shop.name ??
          "未設定サロン",
        address:
          reserved.snapshotMainSalonAddress ??
          toAddress(
            reserved.menuSet?.mainMenu.shop.prefecture ?? null,
            reserved.menuSet?.mainMenu.shop.address ?? null,
          ),
        menuName:
          reserved.snapshotMainMenuName ??
          reserved.menuSet?.mainMenu.title ??
          "未設定メニュー",
        durationMin:
          reserved.snapshotMainMenuDuration ??
          reserved.menuSet?.mainMenu.time ??
          null,
        price:
          reserved.snapshotMainMenuPrice ??
          reserved.menuSet?.mainMenu.price ??
          null,
      },
      setMenu: {
        salonName:
          reserved.snapshotSetSalonName ??
          reserved.menuSet?.setMenu.shop.name ??
          "未設定サロン",
        address:
          reserved.snapshotSetSalonAddress ??
          toAddress(
            reserved.menuSet?.setMenu.shop.prefecture ?? null,
            reserved.menuSet?.setMenu.shop.address ?? null,
          ),
        menuName:
          reserved.snapshotSetMenuName ??
          reserved.menuSet?.setMenu.title ??
          "未設定メニュー",
        durationMin:
          reserved.snapshotSetMenuDuration ??
          reserved.menuSet?.setMenu.time ??
          null,
        price:
          reserved.snapshotSetMenuPrice ??
          reserved.menuSet?.setMenu.price ??
          null,
      },
    },
    message: null,
  };
};
