"use server";

import { AdcotResponse } from "../Response";
import { hasPermission } from "@/utils/authMiddleware";
import { PREFECTURE_LABELS } from "@/shared/prefectures";
import { Prefecture, Prisma, PrismaClient, ReservedStatus, Role } from "@prisma/client";
import type {
  ReservationDetail,
  ReservationListItem,
  ReservationSearchParams,
  ReservationsResult,
} from "@/types/admin/reservation";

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

function resolveReservationTypeByShop({
  reservedShopId,
  mainShopId,
  setShopId,
}: {
  reservedShopId: number;
  mainShopId: number | null | undefined;
  setShopId: number | null | undefined;
}): "メイン予約" | "セット予約" {
  if (mainShopId != null && reservedShopId === mainShopId) return "メイン予約";
  if (setShopId != null && reservedShopId === setShopId) return "セット予約";
  return "メイン予約";
}
// 画面に表示する際の値やテキスト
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
  //権限の確認
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  //DBの窓口作成
  const prisma = new PrismaClient();

  try {
    // where : 検索条件の組み立て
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
    //ここで組み立てたwhereで検索、非同期処理の同時並行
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
    //取得したreservedテーブルのデータをもとに重複なしの配列を取得
    //Map化してid -> 値 を高速参照できるように
    //shopMap: shopId -> shopName, userMap: userId -> 表示用顧客名の感じ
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
    //最終的にこのlistMappedを返して、ページ上に表示させる
    const listMapped: ReservationListItem[] = list.flatMap((r) => {
      const shopName = shopMap.get(r.shopId) ?? null;
      const customerName = userMap.get(r.userId) ?? null;
      const ms = r.menuSetId != null ? menuSetMap.get(r.menuSetId) : undefined;
      const mainTitle =
        r.snapshotMainMenuName ??
        ms?.mainTitle ??
        null;
      const setTitle =
        r.snapshotSetMenuName ??
        ms?.setTitle ??
        null;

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
    const [menuSet, user] = await Promise.all([
      r.menuSetId != null
        ? prisma.menuSet.findUnique({
            where: { id: r.menuSetId },
            include: {
              mainMenu: { include: { shop: true } },
              setMenu: { include: { shop: true } },
            },
          })
        : Promise.resolve(null),
      prisma.user.findUnique({
        where: { id: r.userId },
        select: { familyName: true, firstName: true, email: true, tel: true },
      }),
    ]);
    const customerName = user ? toCustomerDisplayName({ ...user, id: r.userId }) : "—";
    const toAddress = (prefecture: Prefecture | null, address: string | null) =>
      `${prefecture ? PREFECTURE_LABELS[prefecture] : ""}${address ?? ""}`.trim() || null;

    let mainMenuTitle: string | null = r.snapshotMainMenuName ?? null;
    let setMenuTitle: string | null = r.snapshotSetMenuName ?? null;
    let mainMenuTime: number | null = r.snapshotMainMenuDuration ?? null;
    let setMenuTime: number | null = r.snapshotSetMenuDuration ?? null;
    let mainMenuPrice: number | null = r.snapshotMainMenuPrice ?? null;
    let setMenuPrice: number | null = r.snapshotSetMenuPrice ?? null;
    let mainSalonName: string | null = r.snapshotMainSalonName ?? null;
    let setSalonName: string | null = r.snapshotSetSalonName ?? null;
    let mainSalonAddress: string | null = r.snapshotMainSalonAddress ?? null;
    let setSalonAddress: string | null = r.snapshotSetSalonAddress ?? null;

    if (menuSet) {
      // セット予約: snapshot が無い古いデータのフォールバック
      const mainMenu = menuSet.mainMenu;
      const setMenu = menuSet.setMenu;
      if (!mainMenuTitle) mainMenuTitle = mainMenu?.title ?? null;
      if (!setMenuTitle) setMenuTitle = setMenu?.title ?? null;
      if (mainMenuTime == null) mainMenuTime = mainMenu?.time ?? null;
      if (setMenuTime == null) setMenuTime = setMenu?.time ?? null;
      if (mainMenuPrice == null) mainMenuPrice = mainMenu?.price ?? null;
      if (setMenuPrice == null) setMenuPrice = setMenu?.price ?? null;
      if (!mainSalonName) mainSalonName = mainMenu?.shop?.name ?? null;
      if (!setSalonName) setSalonName = setMenu?.shop?.name ?? null;
      if (!mainSalonAddress) {
        mainSalonAddress =
          mainMenu?.shop != null
            ? toAddress(mainMenu.shop.prefecture, mainMenu.shop.address)
            : null;
      }
      if (!setSalonAddress) {
        setSalonAddress =
          setMenu?.shop != null ? toAddress(setMenu.shop.prefecture, setMenu.shop.address) : null;
      }
    }
    const mainSnapshotShopId = (r as any).snapshotMainShopId as
      | number
      | null
      | undefined;
    const setSnapshotShopId = (r as any).snapshotSetShopId as
      | number
      | null
      | undefined;
    const reservationType = resolveReservationTypeByShop({
      reservedShopId: r.shopId,
      mainShopId: menuSet?.mainMenu?.shopId ?? mainSnapshotShopId,
      setShopId: menuSet?.setMenu?.shopId ?? setSnapshotShopId,
    });
    const durationMin = Math.round(
      (r.reserveEndAt.getTime() - r.reserveStartAt.getTime()) / (60 * 1000),
    );
    const detail: ReservationDetail = {
      id: r.id,
      displayId: toDisplayId(r.id),
      type: reservationType,
      customerName,
      tel: user?.tel ?? null,
      mainMenuName: mainMenuTitle,
      setMenuName: setMenuTitle,
      startAt: r.reserveStartAt,
      endAt: r.reserveEndAt,
      durationMin,
      mainMenuTimeMin: mainMenuTime,
      setMenuTimeMin: setMenuTime,
      totalPrice: r.price,
      mainMenu:
        mainMenuTitle || mainSalonName || mainSalonAddress || mainMenuTime != null || mainMenuPrice != null
          ? {
              salonName: mainSalonName ?? "—",
              shopAddress: mainSalonAddress,
              menuName: mainMenuTitle,
              durationMin: mainMenuTime,
              price: mainMenuPrice,
            }
          : null,
      setMenu:
        setMenuTitle || setSalonName || setSalonAddress || setMenuTime != null || setMenuPrice != null
          ? {
              salonName: setSalonName ?? "—",
              shopAddress: setSalonAddress,
              menuName: setMenuTitle,
              durationMin: setMenuTime,
              price: setMenuPrice,
            }
          : null,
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
