import { hashPassword } from "@/utils/Hash";
import { PrismaClient, Gender, UserStatus } from "@prisma/client";

const USER_SEEDS = [
  {
    email: "user-dev@example.com",
    firstName: "太郎",
    familyName: "山田",
    firstNameKana: "タロウ",
    familyNameKana: "ヤマダ",
    gender: Gender.man,
    tel: "090-1234-5678",
  },
  {
    email: "user-dev2@example.com",
    firstName: "花子",
    familyName: "佐藤",
    firstNameKana: "ハナコ",
    familyNameKana: "サトウ",
    gender: Gender.woman,
    tel: "090-2345-6789",
  },
  {
    email: "user-dev3@example.com",
    firstName: "一郎",
    familyName: "田中",
    firstNameKana: "イチロウ",
    familyNameKana: "タナカ",
    gender: Gender.man,
    tel: "080-1234-5678",
  },
  {
    email: "user-dev4@example.com",
    firstName: "美咲",
    familyName: "鈴木",
    firstNameKana: "ミサキ",
    familyNameKana: "スズキ",
    gender: Gender.woman,
    tel: "090-3456-7890",
  },
  {
    email: "user-dev5@example.com",
    firstName: "健太",
    familyName: "高橋",
    firstNameKana: "ケンタ",
    familyNameKana: "タカハシ",
    gender: Gender.man,
    tel: "090-4567-8901",
  },
  {
    email: "user-dev6@example.com",
    firstName: "優子",
    familyName: "伊藤",
    firstNameKana: "ユウコ",
    familyNameKana: "イトウ",
    gender: Gender.woman,
    tel: "080-2345-6789",
  },
];

export const seedUsers = async () => {
  const prisma = new PrismaClient();
  const existing = await prisma.user.findFirst({
    where: { email: USER_SEEDS[0].email },
  });
  if (existing) {
    console.log("skip seed users. already exists.");
    return;
  }
  const password = await hashPassword("user1234");
  await prisma.user.createMany({
    data: USER_SEEDS.map((u) => ({
      email: u.email,
      password,
      firstName: u.firstName,
      familyName: u.familyName,
      firstNameKana: u.firstNameKana,
      familyNameKana: u.familyNameKana,
      gender: u.gender,
      tel: u.tel,
      status: UserStatus.active,
    })),
  });
  console.log("finish seed users.");
};
