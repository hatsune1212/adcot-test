import { PrismaClient } from "@prisma/client";

const DEV_SHOP_EMAILS = [
  "shop-dev@example.com",
  "shop-dev2@example.com",
  "shop-dev3@example.com",
  "shop-dev4@example.com",
  "shop-dev5@example.com",
  "shop-dev6@example.com",
];

function makeTimeOn(date: Date, hours: number, minutes: number) {
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export const seedShopCalendarSettings = async () => {
  const prisma = new PrismaClient();
  const firstShop = await prisma.shop.findFirst({
    where: { email: DEV_SHOP_EMAILS[0] },
    include: { calendarSettings: true },
  });
  if (firstShop?.calendarSettings.length) {
    console.log("skip seed shop_calendar_setting. already exists.");
    return;
  }
  const today = new Date();
  const businessStart = makeTimeOn(today, 10, 0);
  const businessEnd = makeTimeOn(today, 20, 0);
  const lastAccept = makeTimeOn(today, 18, 0);

  for (const email of DEV_SHOP_EMAILS) {
    const shop = await prisma.shop.findFirst({
      where: { email },
      include: { calendarSettings: true },
    });
    if (!shop || shop.calendarSettings.length > 0) continue;

    await prisma.shopCalenderSetting.create({
      data: {
        shopId: shop.id,
        bussinessStartTime: businessStart,
        bussinessEndTime: businessEnd,
        lastAcceptTime: lastAccept,
        regularHolidays: [0], // 0 = 日曜
        specialHolidays: [],
      },
    });
  }
  console.log("finish seed shop_calendar_setting.");
};
