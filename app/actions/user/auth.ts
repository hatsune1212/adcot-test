"use server";

import { AdcotResponse } from "../Response";
import bcrypt from "bcryptjs";
import jwt, { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";
import { UserStatus } from "@prisma/client";
import { prisma } from "./prisma";

export const getAuthenticatedUserId = async (): Promise<number | null> => {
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
      userId?: unknown;
    };
    const userId =
      typeof decoded.userId === "number"
        ? decoded.userId
        : Number(decoded.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return null;
    }
    return userId;
  } catch {
    return null;
  }
};

export const userLogin = async (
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
  const user = await prisma.user.findFirst({
    where: { email },
  });

  if (!user) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }
  if (user.status === UserStatus.inactive || user.status === UserStatus.banned) {
    return {
      code: 404,
      data: null,
      message: "ユーザーが存在しません。",
    };
  }

  const isValid = 
    user.password && (await bcrypt.compare(password, user.password));

  if (!isValid) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const payload = {
    userId: user.id,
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