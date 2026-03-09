"use server";

import { AuthUserType, UserStatus } from "@prisma/client";
import crypto from "node:crypto";
import { AdcotResponse } from "../Response";
import { prisma } from "./prisma";
import jwt, { JwtPayload } from "jsonwebtoken";
import {
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 64;
const ALLOWED_PASSWORD_CHARS =
  /^[A-Za-z0-9!"#$%&()*+,\-./:;<=>?@[\]\\^_`{|}~]+$/;
const ALLOWED_PASSWORD_SYMBOLS = /[!"#$%&()*+,\-./:;<=>?@[\]\\^_`{|}~]/;

const client = new CognitoIdentityProviderClient({
  region: "ap-northeast-1",
});

const isValidPassword = (password: string) => {
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    return false;
  }
  if (!ALLOWED_PASSWORD_CHARS.test(password)) {
    return false;
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = ALLOWED_PASSWORD_SYMBOLS.test(password);
  return hasLetter && hasNumber && hasSymbol;
};

export const requestUserPasswordReset = async (
  email: string,
): Promise<AdcotResponse<{ token?: string }>> => {
  const normalized = email.trim();
  if (!normalized) {
    return {
      code: 400,
      data: null,
      message: "メールアドレスを入力してください。",
    };
  }

  const user = await prisma.user.findFirst({
    where: {
      email: normalized,
      status: UserStatus.active,
    },
  });

  if (!user) {
    return {
      code: 404,
      data: null,
      message: "該当するユーザーが見つかりませんでした。",
    };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expireAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await prisma.passwordResetToken.create({
    data: {
      authUserId: user.id,
      authUserType: AuthUserType.user,
      token,
      expireAt,
    },
  });

  return {
    code: 200,
    data: {
      token: process.env.NODE_ENV !== "production" ? token : undefined,
    },
    message: null,
  };
};

export const resetUserPassword = async (
  token: string,
  newPassword: string,
): Promise<AdcotResponse<never>> => {
  const normalizedToken = token.trim();
  if (!normalizedToken) {
    return {
      code: 400,
      data: null,
      message: "再設定リンクが無効です。",
    };
  }

  if (!isValidPassword(newPassword)) {
    return {
      code: 400,
      data: null,
      message: "パスワードは英字・数字・記号を含む8〜64桁で入力してください。",
    };
  }

  const decoded = jwt.verify(
    token,
    process.env.INVITE_TOKEN_SECRET!,
  ) as JwtPayload;
  if (!decoded.email) {
    return {
      code: 400,
      data: null,
      message: "invalid token.",
    };
  }
  await client.send(
    new AdminSetUserPasswordCommand({
      UserPoolId: process.env.COGNITO_USER_POOL_ID!,
      Username: decoded.email,
      Password: newPassword,
      Permanent: true,
    }),
  );

  return {
    code: 200,
    data: null,
    message: null,
  };
};
