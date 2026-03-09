import { hashPassword } from "@/utils/Hash";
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
      sub: "f7443af8-e0d1-7054-1e71-9ca661157f21",
      name: "しんぷりーじーテスト",
      role: Role.SuperAdmin,
    },
  });
  console.log("finish seed admin users.");
};
