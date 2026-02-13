import { hashPassword } from "@/utils/Hash";
import { PrismaClient, Prefecture, PaymentMethod } from "@prisma/client";

const DEV_SHOP_EMAIL_PREFIX = "shop-dev";

const SHOP_SEEDS = [
  {
    name: "開発用サロン",
    email: "shop-dev@example.com",
    prefecture: Prefecture.Tokyo,
    address: "渋谷区道玄坂1-2-3",
    postCode: "150-0001",
    tel: "03-1234-5678",
    paymentMethod: PaymentMethod.Cash,
  },
  {
    name: "表参道サロン",
    email: "shop-dev2@example.com",
    prefecture: Prefecture.Tokyo,
    address: "港区南青山5-4-3",
    postCode: "107-0062",
    tel: "03-2345-6789",
    paymentMethod: PaymentMethod.Card,
  },
  {
    name: "新宿スタジオ",
    email: "shop-dev3@example.com",
    prefecture: Prefecture.Tokyo,
    address: "新宿区新宿2-1-1",
    postCode: "160-0022",
    tel: "03-3456-7890",
    paymentMethod: PaymentMethod.PayPay,
  },
  {
    name: "横浜ヘアサロン",
    email: "shop-dev4@example.com",
    prefecture: Prefecture.Kanagawa,
    address: "横浜市西区みなとみらい2-3-4",
    postCode: "220-0012",
    tel: "045-123-4567",
    paymentMethod: PaymentMethod.Card,
  },
  {
    name: "大阪梅田店",
    email: "shop-dev5@example.com",
    prefecture: Prefecture.Osaka,
    address: "大阪市北区梅田1-2-3",
    postCode: "530-0001",
    tel: "06-1234-5678",
    paymentMethod: PaymentMethod.Cash,
  },
  {
    name: "名古屋栄店",
    email: "shop-dev6@example.com",
    prefecture: Prefecture.Aichi,
    address: "名古屋市中区栄3-4-5",
    postCode: "460-0008",
    tel: "052-123-4567",
    paymentMethod: PaymentMethod.Card,
  },
];

export const seedShops = async () => {
  const prisma = new PrismaClient();
  const existing = await prisma.shop.findFirst({
    where: { email: SHOP_SEEDS[0].email },
  });
  if (existing) {
    console.log("skip seed shops. already exists.");
    return;
  }
  const password = await hashPassword("shop1234");
  await prisma.shop.createMany({
    data: SHOP_SEEDS.map((s) => ({
      name: s.name,
      email: s.email,
      password,
      prefecture: s.prefecture,
      address: s.address,
      postCode: s.postCode,
      tel: s.tel,
      paymentMethod: s.paymentMethod,
      public: true,
      available: true,
    })),
  });
  console.log("finish seed shops.");
};
