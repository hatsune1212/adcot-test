"use server";

import { AdcotResponse } from "../Response";
import { hashPassword } from "@/utils/Hash";
import { prisma } from "./prisma";
import { UserStatus } from "@prisma/client";
import type {
  SendUserEmailVerificationCodePayload,
  CreateUserWithCodePayload,
} from "@/types/user/account";

function generateSixDigitCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num).padStart(6, "0");
}

export const sendUserEmailVerificationCode = async (
  payload: SendUserEmailVerificationCodePayload
): Promise<AdcotResponse<null>> => {
  const email = payload.email.trim();

  if (!email) {
    return {
      code: 400,
      data: null,
      message: "メールアドレスを入力してください。",
    };
  }

  try {
    // 既存の未使用コードを削除
    await prisma.authorizationCode.deleteMany({
      where: {
        email,
        used: false,
      },
    });

    const code = generateSixDigitCode();
    const expireAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.authorizationCode.create({
      data: {
        email,
        code,
        expireAt,
      },
    });

    // TODO: 認証コード送信用のメール送信処理をここで呼び出す
    // 例: await sendUserVerificationEmail(email, code);

    return {
      code: 200,
      data: null,
      message: null,
    };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message:
        e instanceof Error
          ? e.message
          : "認証コードの送信に失敗しました。",
    };
  }
};

export const verifyUserEmailAndCreateAccount = async (
  payload: CreateUserWithCodePayload
): Promise<AdcotResponse<null>> => {
  const email = payload.email.trim();
  const code = payload.code.trim();

  if (!email || !code) {
    return {
      code: 400,
      data: null,
      message: "メールアドレスと認証コードを入力してください。",
    };
  }

  try {
    const now = new Date();
    const authorizationCode = await prisma.authorizationCode.findFirst({
      where: {
        email,
        code,
        used: false,
        expireAt: {
          gt: now,
        },
      },
    });

    if (!authorizationCode) {
      return {
        code: 400,
        data: null,
        message: "認証コードが無効、または有効期限が切れています。",
      };
    }

    // すでに同じメールアドレスのユーザーが存在しないか確認
    const existingUser = await prisma.user.findFirst({
      where: {
        email,
      },
    });

    if (existingUser) {
      return {
        code: 400,
        data: null,
        message: "このメールアドレスは既に登録されています。",
      };
    }

    // 認証コードを使用済みに更新
    await prisma.authorizationCode.update({
      where: {
        id: authorizationCode.id,
      },
      data: {
        used: true,
      },
    });

    const birthYear = payload.birthYear.trim();
    const birthMonth = payload.birthMonth.trim().padStart(2, "0");
    const birthDay = payload.birthDay.trim().padStart(2, "0");

    let birthday: Date | null = null;
    if (birthYear && birthMonth && birthDay) {
      const dateStr = `${birthYear}-${birthMonth}-${birthDay}`;
      const parsed = new Date(dateStr);
      if (!Number.isNaN(parsed.getTime())) {
        birthday = parsed;
      }
    }

    const hashedPassword = await hashPassword(payload.password.trim());

    //providerは未設定
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        familyName: payload.lastName.trim(),
        firstName: payload.firstName.trim(),
        familyNameKana: payload.lastKana.trim(),
        firstNameKana: payload.firstKana.trim(),
        birthday: birthday,
        gender: payload.gender,
        tel: payload.phone.trim(),
        emailVerifiedAt: new Date(),
        status: UserStatus.active,
      },
    });

    return {
      code: 200,
      data: null,
      message: null,
    };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message:
        e instanceof Error
          ? e.message
          : "ユーザー登録に失敗しました。",
    };
  }
};
