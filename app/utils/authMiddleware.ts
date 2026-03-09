import { NextRequest, NextResponse } from "next/server";
import jwt, { JwtPayload, TokenExpiredError } from "jsonwebtoken";
import { Prisma, Role } from "@prisma/client";
import { cookies } from "next/headers";

export interface AuthenticatedUser extends JwtPayload {
  userId: string;
  role: Role;
}

/**
 * 管理画面でログイン中の管理者の Admin.id を返す。
 * 未ログイン・トークン不正の場合は null。
 */
export const getAuthenticatedAdminId = async (): Promise<number | null> => {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  if (!ACCESS_TOKEN_SECRET) return null;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) return null;
  console.log(ACCESS_TOKEN_SECRET);
  try {
    const decoded = jwt.verify(
      accessToken,
      ACCESS_TOKEN_SECRET,
    ) as JwtPayload & { userId?: unknown };

    const userId =
      typeof decoded.userId === "number"
        ? decoded.userId
        : Number(decoded.userId);

    if (!Number.isInteger(userId) || userId <= 0) return null;
    return userId;
  } catch {
    return null;
  }
};

export const hasPermission = async (requiredRoles: Role[] = []) => {
  const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken");
  if (!accessToken) {
    return false;
  }
  const decoded = jwt.verify(
    accessToken.value,
    ACCESS_TOKEN_SECRET!,
  ) as AuthenticatedUser;
  console.log(decoded, requiredRoles, requiredRoles.includes(decoded.role));
  return requiredRoles.includes(decoded.role);
};
