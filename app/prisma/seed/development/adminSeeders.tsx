import { hashPassword } from "@/app/utils/Hash";
import { PrismaClient, Role } from "@prisma/client";

export const seedAdminUsers = async () => {
  const prisma = new PrismaClient();
  const adminCount = await prisma.admin.count();
  if (adminCount > 0) {
    console.log("skip seed admin users. already exists.");
    return;
  }
  await prisma.admin.create({
    data: {
      email: "dev@simpleasy.jp",
      password: await hashPassword("1234"),
      name: "しんぷりーじーテスト",
      role: Role.SuperAdmin,
    },
  });
  console.log("finish seed admin users.");
};
