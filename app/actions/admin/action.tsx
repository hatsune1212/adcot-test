"use server";

import { PrismaClient, Role } from "@prisma/client";
import { AdcotResponse } from "../Response";
import { hashPassword } from "@/app/utils/Hash";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { authMiddleware, hasPermission } from "@/app/utils/authMiddleware";

export const adminLogin = async (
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

  const prisma = new PrismaClient();
  const admin = await prisma.admin.findUnique({
    where: {
      email: email,
    },
  });
  if (!admin) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }
  if (!admin.available) {
    return {
      code: 404,
      data: null,
      message: "アカウントが停止されています。",
    };
  }
  const isPasswordValid =
    admin.password && (await bcrypt.compare(password, admin.password));
  if (!isPasswordValid) {
    return {
      code: 404,
      data: null,
      message: "メールアドレスかパスワードが間違えています。",
    };
  }
  const payload = {
    userId: admin.id,
    role: admin.role,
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

export const reservations = async () // 検索条件とか
: Promise<AdcotResponse<never>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  return {
    code: 200,
    data: null,
    message: null,
  };
};
