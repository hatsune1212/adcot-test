import { PrismaClient } from "@prisma/client";

const DEV_SHOP_EMAIL = "shop-dev@example.com";

export const seedMenuSets = async () => {
  const prisma = new PrismaClient();
  const shop = await prisma.shop.findFirst({
    where: { email: DEV_SHOP_EMAIL },
    include: { menus: true, menuSets: true },
  });
  if (!shop) {
    console.log("skip seed menu_set. no shop found.");
    return;
  }
  if (shop.menuSets.length > 0) {
    console.log("skip seed menu_set. already exists.");
    return;
  }
  const menus = shop.menus;
  if (menus.length < 2) {
    console.log("skip seed menu_set. need at least 2 menus.");
    return;
  }
  // メニュー組み合わせ: (0,1), (0,2), (1,2), (0,3), (1,3), (2,3) で6セット
  const combinations: [number, number, number, number][] = [
    [0, 1, 12000, 11000], // カット+カラー
    [0, 2, 13000, 12000], // カット+パーマ
    [1, 2, 16000, 15000], // カラー+パーマ
    [0, 3, 7500, 7000],   // カット+トリートメント
    [1, 3, 10000, 9500],  // カラー+トリートメント
    [2, 3, 11000, 10500], // パーマ+トリートメント
  ];
  const toCreate = combinations.slice(0, Math.min(6, menus.length));
  for (const [i, j, price, transferPrice] of toCreate) {
    if (i >= menus.length || j >= menus.length) break;
    await prisma.menuSet.create({
      data: {
        shopId: shop.id,
        mainMenuId: menus[i].id,
        setMenuId: menus[j].id,
        price,
        transferPrice,
      },
    });
  }
  console.log("finish seed menu_set.");
};
