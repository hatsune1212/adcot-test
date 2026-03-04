"use server";

import { AdcotResponse } from "../Response";
import { prisma } from "./prisma";

export type FreewordSuggestion = {
  type: "salon" | "menu";
  label: string;
  subLabel?: string;
};

const normalize = (value: string) => value.trim();

export const searchFreewordSuggestions = async (params: {
  keyword: string;
  limit?: number;
}): Promise<AdcotResponse<FreewordSuggestion[]>> => {
  const keyword = normalize(params.keyword);
  const limit = Math.min(Math.max(params.limit ?? 8, 1), 20);

  if (!keyword) {
    return { code: 200, data: [], message: null };
  }

  try {
    const [shops, menus] = await Promise.all([
      prisma.shop.findMany({
        where: {
          name: { contains: keyword },
          available: true,
          public: true,
        },
        select: { name: true, prefecture: true },
        orderBy: { id: "desc" },
        take: limit,
      }),
      prisma.menu.findMany({
        where: {
          title: { contains: keyword },
          available: true,
          public: true,
          shop: {
            available: true,
            public: true,
          },
        },
        select: {
          title: true,
          shop: { select: { name: true } },
        },
        orderBy: { id: "desc" },
        take: limit,
      }),
    ]);

    const salonSuggestions: FreewordSuggestion[] = shops
      .filter((shop) => typeof shop.name === "string" && shop.name.trim() !== "")
      .map((shop) => ({
        type: "salon",
        label: shop.name as string,
        subLabel: shop.prefecture ?? undefined,
      }));

    const menuSuggestions: FreewordSuggestion[] = menus
      .filter((menu) => typeof menu.title === "string" && menu.title.trim() !== "")
      .map((menu) => ({
        type: "menu",
        label: menu.title as string,
        subLabel: menu.shop.name ?? undefined,
      }));

    const all = [...salonSuggestions, ...menuSuggestions];
    const seen = new Set<string>();
    const unique = all.filter((item) => {
      const key = `${item.type}:${item.label.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const startsWith = unique.filter((item) =>
      item.label.toLowerCase().startsWith(keyword.toLowerCase()),
    );
    const containsOnly = unique.filter(
      (item) => !item.label.toLowerCase().startsWith(keyword.toLowerCase()),
    );

    return {
      code: 200,
      data: [...startsWith, ...containsOnly].slice(0, limit),
      message: null,
    };
  } catch (error) {
    return {
      code: 500,
      data: null,
      message: error instanceof Error ? error.message : "検索候補の取得に失敗しました。",
    };
  }
};

