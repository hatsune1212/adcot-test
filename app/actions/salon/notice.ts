"use server";

import { AdcotResponse } from "../Response";
import {
  NotificationCategory,
  NotificationRecipientType,
} from "@prisma/client";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";
import type {
  SalonNoticeCategory,
  SalonNoticeDetail,
  SalonNoticeListItem,
} from "./types";

const CATEGORY_LABEL: Record<NotificationCategory, SalonNoticeCategory> = {
  reservation_created: "新規予約",
  reservation_canceled: "キャンセル",
  reservation_confirmed: "新規予約",
  system: "システム",
};

const toReadStatus = (isRead: boolean): "未読" | "既読" =>
  isRead ? "既読" : "未読";

export const getSalonNoticeList = async (): Promise<
  AdcotResponse<SalonNoticeListItem[]>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const rows = await prisma.notification.findMany({
    where: {
      recipientType: NotificationRecipientType.shop,
      recipientId: shopId,
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    code: 200,
    data: rows.map((row) => ({
      id: row.id,
      category: CATEGORY_LABEL[row.category],
      title: row.title ?? "お知らせ",
      receivedAt: row.createdAt.toISOString(),
      readStatus: toReadStatus(row.isRead),
    })),
    message: null,
  };
};

export const getSalonNoticeDetail = async (
  noticeId: number,
): Promise<AdcotResponse<SalonNoticeDetail>> => {
  if (!Number.isInteger(noticeId) || noticeId <= 0) {
    return {
      code: 400,
      data: null,
      message: "お知らせIDが不正です。",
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

  const notice = await prisma.notification.findFirst({
    where: {
      id: noticeId,
      recipientType: NotificationRecipientType.shop,
      recipientId: shopId,
    },
  });

  if (!notice) {
    return {
      code: 404,
      data: null,
      message: "お知らせが見つかりません。",
    };
  }

  return {
    code: 200,
    data: {
      id: notice.id,
      category: CATEGORY_LABEL[notice.category],
      title: notice.title ?? "お知らせ",
      body: notice.body ?? "",
      receivedAt: notice.createdAt.toISOString(),
      readStatus: toReadStatus(notice.isRead),
    },
    message: null,
  };
};

export const setSalonNoticeReadStatus = async (
  noticeIds: number[],
  isRead: boolean,
): Promise<AdcotResponse<{ updatedCount: number }>> => {
  if (!Array.isArray(noticeIds) || noticeIds.length === 0) {
    return {
      code: 400,
      data: null,
      message: "対象のお知らせが選択されていません。",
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

  const update = await prisma.notification.updateMany({
    where: {
      id: { in: noticeIds },
      recipientType: NotificationRecipientType.shop,
      recipientId: shopId,
    },
    data: {
      isRead,
      readAt: isRead ? new Date() : null,
    },
  });

  return {
    code: 200,
    data: { updatedCount: update.count },
    message: null,
  };
};
