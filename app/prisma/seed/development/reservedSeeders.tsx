import { PrismaClient, ReservedStatus } from "@prisma/client";

const DEV_SHOP_EMAIL = "shop-dev@example.com";
const DEV_USER_EMAILS = [
  "user-dev@example.com",
  "user-dev2@example.com",
  "user-dev3@example.com",
  "user-dev4@example.com",
  "user-dev5@example.com",
  "user-dev6@example.com",
];

export const seedReserveds = async () => {
  const prisma = new PrismaClient();
  const count = await prisma.reserved.count();
  if (count >= 6) {
    console.log("skip seed reserved. already exists.");
    return;
  }
  const shop = await prisma.shop.findFirst({
    where: { email: DEV_SHOP_EMAIL },
    include: { menuSets: true },
  });
  const users = await prisma.user.findMany({
    where: { email: { in: DEV_USER_EMAILS } },
    orderBy: { id: "asc" },
  });
  if (!shop || shop.menuSets.length === 0 || users.length === 0) {
    console.log("skip seed reserved. need shop, users and menu_set.");
    return;
  }
  const menuSets = shop.menuSets;
  const statuses: ReservedStatus[] = [
    ReservedStatus.pending,
    ReservedStatus.confirmed,
    ReservedStatus.completed,
    ReservedStatus.confirmed,
    ReservedStatus.pending,
    ReservedStatus.canceled,
  ];
  const baseStart = new Date();
  baseStart.setHours(10, 0, 0, 0);
  const baseEnd = new Date();
  baseEnd.setHours(11, 30, 0, 0);

  const data = Array.from({ length: 6 }, (_, i) => {
    const menuSet = menuSets[i % menuSets.length];
    const user = users[i % users.length];
    const start = new Date(baseStart.getTime() + i * 86400000);
    const end = new Date(baseEnd.getTime() + i * 86400000);
    return {
      menuSetId: menuSet.id,
      userId: user.id,
      shopId: shop.id,
      reserveStartAt: start,
      reserveEndAt: end,
      status: statuses[i],
      price: i % 2 === 0 ? menuSet.price : menuSet.transferPrice,
    };
  });

  await prisma.reserved.createMany({ data });
  console.log("finish seed reserved.");
};
