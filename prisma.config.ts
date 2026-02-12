import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "app/prisma/schema.prisma",
  migrations: {
    seed: "tsx --tsconfig tsconfig.json app/prisma/seed.tsx",
  },
});
