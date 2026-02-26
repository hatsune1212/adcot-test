"use server";

import { AdcotResponse } from "../Response";
import { PaymentMethod, Prefecture } from "@prisma/client";
import { prisma } from "./prisma";
import { getAuthenticatedShopId } from "./auth";

export type SalonBasicSetting = {
  isPublic: boolean;
  name: string;
  postCode: string | null;
  prefecture: Prefecture | null;
  address: string | null;
  tel: string | null;
  paymentMethod: PaymentMethod | null;
  url: string | null;
  equipment: string | null;
  picture: string | null;
  station: { name: string; distance: string }[];
  description: string | null;
  precaution: string | null;
};

const normalizeStations = (value: unknown) => {
  if (Array.isArray(value)) {
    return value
      .map((v) => ({
        name: String((v as any)?.name ?? ""),
        distance: String((v as any)?.distance ?? ""),
      }))
      .filter((s) => s.name.length > 0 || s.distance.length > 0);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return [{ name: value, distance: "" }];
  }
  return [];
};

export const getSalonBasicSetting = async (): Promise<
  AdcotResponse<SalonBasicSetting>
> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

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
    data: {
      isPublic: shop.public,
      name: shop.name ?? "",
      postCode: shop.postCode ?? null,
      prefecture: shop.prefecture ?? null,
      address: shop.address ?? null,
      tel: shop.tel ?? null,
      paymentMethod: shop.paymentMethod ?? null,
      url: shop.url ?? null,
      equipment: shop.equipment ?? null,
      picture: shop.picture ?? null,
      station: normalizeStations(shop.station),
      description: shop.description ?? null,
      precaution: shop.precaution ?? null,
    },
    message: null,
  };
};

export const saveSalonBasicSetting = async (data: {
  isPublic: boolean;
  name: string;
  postCode: string | null;
  prefecture: Prefecture | null;
  address: string | null;
  tel: string | null;
  paymentMethod: PaymentMethod | null;
  url: string | null;
  equipment: string | null;
  picture: string | null;
  station: { name: string; distance: string }[];
  description: string | null;
  precaution: string | null;
}): Promise<AdcotResponse<never>> => {
  const shopId = await getAuthenticatedShopId();
  if (!shopId) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }

  await prisma.shop.update({
    where: { id: shopId },
    data: {
      public: data.isPublic,
      name: data.name,
      postCode: data.postCode,
      prefecture: data.prefecture ?? null,
      address: data.address ?? null,
      tel: data.tel ?? null,
      paymentMethod: data.paymentMethod ?? null,
      url: data.url ?? null,
      equipment: data.equipment ?? null,
      picture: data.picture ?? null,
      station: data.station.length > 0 ? data.station as any : null,
      description: data.description ?? null,
      precaution: data.precaution ?? null,
    },
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};
