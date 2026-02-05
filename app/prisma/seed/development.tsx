import { seedAdminUsers } from "./development/adminSeeders";

export const seed = async () => {
  try {
    console.log("🌱 Running all seed...");
    await seedAdminUsers();
    console.log("🌱 Finish all seed...");
  } catch (error) {
    console.log(error);
  }
};
