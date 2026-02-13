import { seedAdminUsers } from "./development/adminSeeders";
import { seedShops } from "./development/shopSeeders";
import { seedMenus } from "./development/menuSeeders";
import { seedUsers } from "./development/userSeeders";
import { seedShopCalendarSettings } from "./development/shopCalendarSettingSeeders";
import { seedMenuSets } from "./development/menuSetSeeders";
import { seedReserveds } from "./development/reservedSeeders";

export const seed = async () => {
  try {
    console.log("🌱 Running all seed...");
    await seedAdminUsers();
    await seedShops();
    await seedMenus();
    await seedUsers();
    await seedShopCalendarSettings();
    await seedMenuSets();
    await seedReserveds();
    console.log("🌱 Finish all seed...");
  } catch (error) {
    console.log(error);
  }
};
