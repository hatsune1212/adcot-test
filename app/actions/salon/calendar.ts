"use server";

import { AdcotResponse } from "../Response";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";
import { Prisma } from "@prisma/client";

const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

const toTimeDate = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return new Date(1970, 0, 1, h || 0, m || 0);
};

const toTimeString = (value: Date | null) => {
  if (!value) return "";
  const h = value.getHours();
  const m = value.getMinutes();
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const toDayIndexes = (values: unknown) => {
  if (!Array.isArray(values)) return [] as number[];
  return values
    .map((v) => WEEKDAY_KEYS.indexOf(String(v) as any))
    .filter((i) => i >= 0);
};

export type CalendarSetting = {
  openTime: string;
  closeTime: string;
  lastAcceptTime: string;
  regularHolidays: number[];
  specialHolidays: string[];
  calendar: {
    times: string[];
    matrix: boolean[][];
  } | null;
};

export const getCalendarSetting = async (): Promise<
  AdcotResponse<CalendarSetting>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const setting = await prisma.shopCalenderSetting.findFirst({
    where: { shopId },
  });

  if (!setting) {
    return {
      code: 200,
      data: {
        openTime: "07:00",
        closeTime: "21:00",
        lastAcceptTime: "20:00",
        regularHolidays: [],
        specialHolidays: [],
        calendar: null,
      },
      message: null,
    };
  }

  return {
    code: 200,
    data: {
      openTime: toTimeString(setting.bussinessStartTime) || "07:00",
      closeTime: toTimeString(setting.bussinessEndTime) || "21:00",
      lastAcceptTime: toTimeString(setting.lastAcceptTime) || "20:00",
      regularHolidays: toDayIndexes(setting.regularHolidays),
      specialHolidays: Array.isArray(setting.specialHolidays)
        ? setting.specialHolidays.map((v) => String(v))
        : [],
      calendar:
        setting.calendar &&
        typeof setting.calendar === "object" &&
        Array.isArray((setting.calendar as any).times) &&
        Array.isArray((setting.calendar as any).matrix)
          ? {
              times: (setting.calendar as any).times.map((t: any) => String(t)),
              matrix: (setting.calendar as any).matrix as boolean[][],
            }
          : null,
    },
    message: null,
  };
};

export const saveCalendarSetting = async (data: CalendarSetting) => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  const regularHolidays = data.regularHolidays.map(
    (idx) => WEEKDAY_KEYS[idx],
  );

  const payload = {
    bussinessStartTime: toTimeDate(data.openTime),
    bussinessEndTime: toTimeDate(data.closeTime),
    lastAcceptTime: toTimeDate(data.lastAcceptTime),
    regularHolidays,
    specialHolidays: data.specialHolidays,
    calendar: data.calendar
      ? {
          times: data.calendar.times,
          matrix: data.calendar.matrix,
        }
      : Prisma.DbNull,
  };

  const existing = await prisma.shopCalenderSetting.findFirst({
    where: { shopId },
  });

  if (existing) {
    await prisma.shopCalenderSetting.update({
      where: { id: existing.id },
      data: payload,
    });
  } else {
    await prisma.shopCalenderSetting.create({
      data: { shopId, ...payload },
    });
  }

  return {
    code: 200,
    data: null,
    message: null,
  };
};
