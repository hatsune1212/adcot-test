"use server";

import { AdcotResponse } from "../Response";
import { hasPermission, getAuthenticatedAdminId } from "@/utils/authMiddleware";
import { hashPassword } from "@/utils/Hash";
import { Prisma, PrismaClient, Role } from "@prisma/client";
import type {
  SalonListItem,
  SalonSearchParams,
  SalonDetail,
  SalonCreateParams,
  SalonUpdateParams,
  SalonsResult,
} from "@/types/admin/salon";
import type { CategoryKey } from "@/shared/categories";
import {
  CognitoIdentityProviderClient,
  AdminCreateUserCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { sendEmail } from "@/lib/ses";
import jwt from "jsonwebtoken";

const PAGE_SIZE_DEFAULT = 30;

const client = new CognitoIdentityProviderClient({
  region: "ap-northeast-1",
});

// DBから取ってきたIDをフロント表示用のIDに変換する関数
function toDisplayId(id: number): string {
  return "S" + String(id).padStart(6, "0");
}
// 逆にフロント表示用IDをDB用に変換する関数
function parseSalonId(id: string): number | null {
  const num = parseInt(id.replace(/\D/g, ""), 10);
  return Number.isNaN(num) ? null : num;
}

// shopレコードを詳細画面用に変換
function shopToDetail(shop: {
  id: number;
  category: unknown;
  name: string | null;
  available: boolean;
  email: string | null;
  tel: string | null;
  adminMemo: string | null;
}): SalonDetail {
  const types = Array.isArray(shop.category) ? shop.category : [];
  return {
    id: shop.id,
    displayId: toDisplayId(shop.id),
    shopId: toDisplayId(shop.id),
    types: types as CategoryKey[],
    name: shop.name ?? "",
    status: shop.available ? "有効" : "停止",
    email: shop.email ?? "",
    tel: shop.tel ?? "",
    adminMemo: shop.adminMemo ?? null,
  };
}

// shopデータを一覧画面表示用に変換
function toDisplaySalonInfo(s: {
  id: number;
  category: unknown;
  name: string | null;
  available: boolean;
}): SalonListItem {
  const types = Array.isArray(s.category) ? s.category : [];
  return {
    id: s.id,
    displayId: toDisplayId(s.id),
    shopId: toDisplayId(s.id),
    types: types as CategoryKey[],
    name: s.name ?? "",
    status: s.available ? "有効" : "停止",
  };
}

// サロンのcategoryとtypesが一致するか
// フロントで送られてくるtypeとサロンのカテゴリーが一つでも一致していたらtrueで表示に残す
function shopMatchesTypes(
  category: unknown,
  filterTypes: CategoryKey[],
): boolean {
  const arr = Array.isArray(category) ? category : [];
  return filterTypes.some((t) => arr.includes(t));
}

export const salons = async (
  params: SalonSearchParams = {},
): Promise<AdcotResponse<SalonsResult | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return {
      code: 401,
      data: null,
      message: "Permission denied",
    };
  }
  const prisma = new PrismaClient();
  try {
    const page = params.page ?? 1;
    const pageSize = PAGE_SIZE_DEFAULT;
    // 検索用whereの組み立て
    const where: Prisma.ShopWhereInput = {};

    if (params.id != null && params.id !== "") {
      const num = parseInt(params.id.replace(/\D/g, ""), 10);
      if (!Number.isNaN(num)) where.id = num;
    }
    if (params.name != null && params.name !== "") {
      where.name = { contains: params.name };
    }
    if (params.status != null && params.status !== "すべて") {
      where.available = params.status === "有効";
    }
    // typesがあるか確認
    const hasTypesFilter = params.types != null && params.types.length > 0;
    // typesがある場合の検索
    if (hasTypesFilter) {
      const rows = await prisma.shop.findMany({
        where,
        orderBy: { id: "asc" },
        select: {
          id: true,
          category: true,
          name: true,
          available: true,
        },
      });
      const filtered = rows.filter((row) =>
        shopMatchesTypes(row.category, params.types!),
      );
      const total = filtered.length;
      const start = (page - 1) * pageSize;
      const pageRows = filtered.slice(start, start + pageSize);
      const list: SalonListItem[] = pageRows.map((row) =>
        toDisplaySalonInfo(row),
      );
      return {
        code: 200,
        data: {
          list,
          total,
          totalPages: Math.max(1, Math.ceil(total / pageSize)),
        },
        message: null,
      };
    }
    // typesがない場合のすべてのカテゴリーが対象になる
    const [rows, total] = await Promise.all([
      prisma.shop.findMany({
        where,
        orderBy: { id: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          category: true,
          name: true,
          available: true,
        },
      }),
      prisma.shop.count({ where }),
    ]);

    const list: SalonListItem[] = rows.map((row) => toDisplaySalonInfo(row));

    return {
      code: 200,
      data: {
        list,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
      message: null,
    };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message: e instanceof Error ? e.message : "Failed to fetch salons",
    };
  }
};

export const getSalonDetail = async (
  id: string,
): Promise<AdcotResponse<SalonDetail | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return { code: 401, data: null, message: "Permission denied" };
  }
  const numericId = parseSalonId(id);
  if (numericId === null) {
    return { code: 404, data: null, message: "サロンが見つかりません。" };
  }
  const prisma = new PrismaClient();
  const shop = await prisma.shop.findUnique({
    where: { id: numericId },
    select: {
      id: true,
      category: true,
      name: true,
      available: true,
      email: true,
      tel: true,
      adminMemo: true,
    },
  });
  if (!shop) {
    return { code: 404, data: null, message: "サロンが見つかりません。" };
  }
  return {
    code: 200,
    data: shopToDetail(shop),
    message: null,
  };
};

export const createSalon = async (
  data: SalonCreateParams,
): Promise<AdcotResponse<SalonDetail | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return { code: 401, data: null, message: "Permission denied" };
  }
  if (!data.name?.trim()) {
    return { code: 400, data: null, message: "サロン名を入力してください。" };
  }
  const prisma = new PrismaClient();
  try {
    // すでに同じemailが存在しないか確認
    if (data.email.trim()) {
      const existing = await prisma.shop.findFirst({
        where: { email: data.email.trim() },
      });
      if (existing) {
        return {
          code: 400,
          data: null,
          message: "このメールアドレスは既に使用されています。",
        };
      }
    }
    const result = await client.send(
      new AdminCreateUserCommand({
        UserPoolId: process.env.COGNITO_USER_POOL_ID!,
        Username: data.email,
        UserAttributes: [
          {
            Name: "email",
            Value: data.email,
          },
          {
            Name: "email_verified",
            Value: "true",
          },
        ],
        MessageAction: "SUPPRESS",
      }),
    );
    const sub = result.User?.Attributes?.find((a) => a.Name === "sub")?.Value;
    if (!sub) {
      throw Error("サロンの登録に失敗しました。");
    }
    const token = jwt.sign(
      { email: data.email },
      process.env.INVITE_TOKEN_SECRET!,
      {
        expiresIn: "24h",
      },
    );
    await sendEmail(
      data.email,
      "ユーザー作成のお知らせ",
      `
      http://localhost:3000/salon/password/initialize?token=${token}
      `,
    );
    // 誰がこのsalonを作成したのか残すためcreatedByAdminIdを取得
    const createdByAdminId = await getAuthenticatedAdminId();
    const createData: Prisma.ShopCreateInput = {
      name: data.name.trim(),
      sub: sub,
      email: data.email.trim(),
      tel: data.tel?.trim() || null,
      category: data.types,
      available: data.status === "有効",
      adminMemo: data.adminMemo?.trim() || null,
      createdByAdminId: createdByAdminId ?? undefined,
      public: false,
    };
    const created = await prisma.shop.create({
      data: createData,
    });
    return {
      code: 200,
      data: shopToDetail(created),
      message: null,
    };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message: e instanceof Error ? e.message : "サロンの登録に失敗しました。",
    };
  }
};

export const updateSalon = async (
  id: string,
  data: SalonUpdateParams,
): Promise<AdcotResponse<SalonDetail | null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return { code: 401, data: null, message: "Permission denied" };
  }
  const numericId = parseSalonId(id);
  if (numericId === null) {
    return { code: 404, data: null, message: "サロンが見つかりません。" };
  }
  const prisma = new PrismaClient();
  try {
    const existing = await prisma.shop.findUnique({ where: { id: numericId } });
    if (!existing) {
      return { code: 404, data: null, message: "サロンが見つかりません。" };
    }
    // emailが他のサロンと重複しているサロンがないか確認
    if (data.email?.trim()) {
      const duplicate = await prisma.shop.findFirst({
        where: {
          email: data.email.trim(),
          id: { not: numericId },
        },
      });
      if (duplicate) {
        return {
          code: 400,
          data: null,
          message: "このメールアドレスは既に使用されています。",
        };
      }
    }
    // updateデータの組み立て
    const updateData: Parameters<PrismaClient["shop"]["update"]>[0]["data"] = {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      tel: data.tel?.trim() || null,
      category: data.types,
      available: data.status === "有効",
      adminMemo: data.adminMemo?.trim() || null,
    };
    const updated = await prisma.shop.update({
      where: { id: numericId },
      data: updateData,
    });
    return {
      code: 200,
      data: shopToDetail(updated),
      message: null,
    };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message: e instanceof Error ? e.message : "サロンの更新に失敗しました。",
    };
  }
};

export const deleteSalon = async (id: string): Promise<AdcotResponse<null>> => {
  if (!(await hasPermission([Role.SuperAdmin]))) {
    return { code: 401, data: null, message: "Permission denied" };
  }
  const numericId = parseSalonId(id);
  if (numericId === null) {
    return { code: 404, data: null, message: "サロンが見つかりません。" };
  }
  const prisma = new PrismaClient();
  try {
    const existing = await prisma.shop.findUnique({ where: { id: numericId } });
    if (!existing) {
      return { code: 404, data: null, message: "サロンが見つかりません。" };
    }
    await prisma.shop.delete({ where: { id: numericId } });
    return { code: 200, data: null, message: null };
  } catch (e) {
    return {
      code: 500,
      data: null,
      message: e instanceof Error ? e.message : "サロンの削除に失敗しました。",
    };
  }
};
