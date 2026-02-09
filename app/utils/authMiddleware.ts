import { NextRequest, NextResponse } from "next/server";
import jwt, { JwtPayload, TokenExpiredError } from "jsonwebtoken";
import { Prisma, Role } from "@prisma/client";
import { cookies } from "next/headers";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

export interface AuthenticatedUser extends JwtPayload {
  userId: string;
  role: Role;
}

export const hasPermission = async (requiredRoles: Role[] = []) => {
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
