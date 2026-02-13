import { PrismaClient } from "@prisma/client";

const DEV_SHOP_EMAIL = "shop-dev@example.com";

const MENU_SEEDS = [
  { title: "カット", description: "通常カット", price: 5000, time: 60 },
  { title: "カラー", description: "フルカラー", price: 8000, time: 90 },
  { title: "パーマ", description: "コールドパーマ", price: 9000, time: 120 },
  { title: "トリートメント", description: "集中トリートメント", price: 3000, time: 30 },
  { title: "ヘッドスパ", description: "15分ヘッドスパ", price: 2000, time: 15 },
  { title: "カット+カラー", description: "カットとカラーのセット", price: 12000, time: 150 },
];

export const seedMenus = async () => {
  const prisma = new PrismaClient();
  const shop = await prisma.shop.findFirst({
    where: { email: DEV_SHOP_EMAIL },
    include: { menus: true },
  });
  if (!shop) {
    console.log("skip seed menus. no shop found.");
    return;
  }
  if (shop.menus.length > 0) {
    console.log("skip seed menus. already exists.");
    return;
  }
  await prisma.menu.createMany({
    data: MENU_SEEDS.map((m) => ({
      shopId: shop.id,
      title: m.title,
      description: m.description,
      price: m.price,
      time: m.time,
      public: true,
      available: true,
    })),
  });
  console.log("finish seed menus.");
};
