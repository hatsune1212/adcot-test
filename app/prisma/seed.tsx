import { PrismaClient } from "@prisma/client";
import { seed as developmentSeed } from "./seed/development";

export async function main() {
  const prisma = new PrismaClient();
  try {
    console.log("Seed being run...");
    // Determine environment and run appropriate seed
    const environment = process.env.NODE_ENV || "development";

    if (environment === "production") {
      console.log("Running production seed...");
    } else {
      console.log("Running development seed...");
      await developmentSeed();
    }

    console.log("Seed completed successfully");
  } catch (error) {
    console.error("Error in seed:", (error as Error).stack);
  } finally {
    await prisma.$disconnect();
  }
}

main();
