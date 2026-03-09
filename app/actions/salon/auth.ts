"use server";

import { AdcotResponse } from "../Response";
import crypto from "crypto";
import jwt, { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import {
  AdminInitiateAuthCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider";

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
    const decoded = jwt.verify(
      accessToken,
      ACCESS_TOKEN_SECRET,
    ) as JwtPayload & {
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
  const hash = crypto
    .createHmac("sha256", process.env.COGNITO_CLIENT_SECRET!)
    .update(email + process.env.COGNITO_CLIENT_ID!)
    .digest("base64");
  const command = new AdminInitiateAuthCommand({
    UserPoolId: process.env.COGNITO_USER_POOL_ID!,
    ClientId: process.env.COGNITO_CLIENT_ID!,
    AuthFlow: "ADMIN_NO_SRP_AUTH",
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
      SECRET_HASH: hash,
    },
  });

  const client = new CognitoIdentityProviderClient({
    region: "ap-northeast-1",
  });

  const result = await client.send(command);

  const idToken = result.AuthenticationResult?.IdToken!;

  const data = jwt.decode(idToken) as any;

  const sub = data.sub;

  const shop = await prisma.shop.findFirst({
    where: { sub },
  });

  if (!shop || !shop.available) {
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
