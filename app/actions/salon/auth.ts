"use server";

import { AdcotResponse } from "../Response";
import bcrypt from "bcryptjs";
import jwt, { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const getAuthenticatedShopId = async (): Promise<number | null> => {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  if (!ACCESS_TOKEN_SECRET) {
    return null;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return null;
  }

  try {
    const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET) as JwtPayload & {
      shopId?: unknown;
    };
    const shopId =
      typeof decoded.shopId === "number"
        ? decoded.shopId
        : Number(decoded.shopId);
    if (!Number.isInteger(shopId) || shopId <= 0) {
      return null;
    }
    return shopId;
  } catch {
    return null;
  }
};

export const salonLogin = async (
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

  const shop = await prisma.shop.findFirst({
    where: { email },
  });

  if (!shop || !shop.available) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }

  const isValid =
    shop.password && (await bcrypt.compare(password, shop.password));

  if (!isValid) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }

  const payload = {
    shopId: shop.id,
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
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    expires: new Date(Date.now() + 60 * 60 * 1000),
  });
  cookieStore.set({
    name: "refreshToken",
    value: refreshToken,
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    expires: new Date(Date.now() + 60 * 60 * 24 * 30 * 1000),
  });

  return {
    code: 200,
    data: null,
    message: null,
  };
};
