"use server";

import { AdcotResponse } from "../Response";
import { prisma } from "./prisma";

const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type AvailableSlot = {
  start: string;
  end: string;
};

export type AvailableSlotResult = {
  date: string;
  slots: AvailableSlot[];
};

const toMinutes = (d: Date | null) => (d ? d.getHours() * 60 + d.getMinutes() : null);

const parseDateYmd = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};

const toMinutesFromString = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const buildDateAtMinutes = (date: Date, minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
};

const buildTimeStrings = (startMin: number, endMin: number) => {
  const list: string[] = [];
  for (let m = startMin; m <= endMin; m += 30) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    list.push(`${String(h).padStart(2, "0")}:${mm === 0 ? "00" : "30"}`);
  }
  return list;
};

const dayIndexFromDate = (d: Date) => (d.getDay() + 6) % 7; // Mon=0

const toDayIndexes = (values: unknown) => {
  if (!Array.isArray(values)) return [] as number[];
  return values
    .map((v) => WEEKDAY_KEYS.indexOf(String(v) as any))
    .filter((i) => i >= 0);
};

const formatYmd = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};

export const getShopAvailableSlots = async (params: {
  shopId: number;
  date: string;
  durationMinutes: number;
  notBefore?: string;
}): Promise<AdcotResponse<AvailableSlotResult>> => {
  const { shopId, date, durationMinutes, notBefore } = params;

  if (!Number.isInteger(shopId) || shopId <= 0) {
    return { code: 400, data: null, message: "不正な店舗IDです。" };
  }
  if (!durationMinutes || durationMinutes <= 0) {
    return { code: 400, data: null, message: "施術時間が不正です。" };
  }

  const baseDate = parseDateYmd(date);
  if (!baseDate) {
    return { code: 400, data: null, message: "日付の形式が不正です。" };
  }

  const notBeforeDate = notBefore ? new Date(notBefore) : null;

  const setting = await prisma.shopCalenderSetting.findFirst({ where: { shopId } });

  if (!setting) {
    return {
      code: 400,
      data: null,
      message: "カレンダー設定が未設定です。",
    };
  }

  const openMin = toMinutes(setting.bussinessStartTime);
  const closeMin = toMinutes(setting.bussinessEndTime);
  const lastAcceptMin = toMinutes(setting.lastAcceptTime);

  if (openMin === null || closeMin === null || lastAcceptMin === null) {
    return {
      code: 400,
      data: null,
      message: "カレンダーの営業時間が未設定です。",
    };
  }

  const regularHolidayIndexes = toDayIndexes(setting?.regularHolidays ?? []);
  const specialHolidays = Array.isArray(setting?.specialHolidays)
    ? (setting.specialHolidays as unknown[]).map((v) => String(v))
    : [];

  const dow = dayIndexFromDate(baseDate);
  if (regularHolidayIndexes.includes(dow)) {
    return { code: 200, data: { date, slots: [] }, message: null };
  }
  if (specialHolidays.some((h) => formatYmd(new Date(h)) === date)) {
    return { code: 200, data: { date, slots: [] }, message: null };
  }

  const calendar = setting?.calendar as { times?: unknown; matrix?: unknown } | null;
  const calendarTimes = Array.isArray(calendar?.times)
    ? (calendar.times as unknown[]).map((t) => String(t))
    : null;
  const calendarMatrix = Array.isArray(calendar?.matrix)
    ? (calendar.matrix as boolean[][])
    : null;

  const times = calendarTimes ?? buildTimeStrings(openMin, lastAcceptMin);
  const matrix = calendarMatrix ?? times.map(() => Array.from({ length: 7 }, () => true));

  const startOfDay = new Date(baseDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(baseDate);
  endOfDay.setHours(23, 59, 59, 999);

  const reserved = await prisma.reserved.findMany({
    where: {
      shopId,
      reserveStartAt: { gte: startOfDay, lte: endOfDay },
      status: { not: "canceled" },
    },
    select: {
      reserveStartAt: true,
      reserveEndAt: true,
    },
  });

  const busyRanges = reserved.map((r) => [r.reserveStartAt.getTime(), r.reserveEndAt.getTime()]);

  const slots: AvailableSlot[] = [];

  times.forEach((time, idx) => {
    if (!matrix[idx]?.[dow]) return;

    const startMin = toMinutesFromString(time);
    if (startMin > lastAcceptMin) return;

    const start = buildDateAtMinutes(baseDate, startMin);
    if (notBeforeDate && start < notBeforeDate) return;

    const end = new Date(start);
    end.setMinutes(end.getMinutes() + durationMinutes);

    const endMin = startMin + durationMinutes;
    if (endMin > closeMin) return;

    const overlap = busyRanges.some(([bStart, bEnd]) => start.getTime() < bEnd && end.getTime() > bStart);
    if (overlap) return;

    slots.push({ start: start.toISOString(), end: end.toISOString() });
  });

  return { code: 200, data: { date, slots }, message: null };
};
