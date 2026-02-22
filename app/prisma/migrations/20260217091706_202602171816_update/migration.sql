/*
  Warnings:

  - You are about to alter the column `picture` on the `menu` table. The data in that column could be lost. The data in that column will be cast from `MediumBlob` to `VarChar(191)`.
  - Made the column `menu_set_id` on table `reserved` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `reserved` DROP FOREIGN KEY `reserved_menu_set_id_fkey`;

-- DropIndex
DROP INDEX `reserved_menu_set_id_fkey` ON `reserved`;

-- AlterTable
ALTER TABLE `menu` MODIFY `picture` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `reserved` MODIFY `menu_set_id` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_menu_set_id_fkey` FOREIGN KEY (`menu_set_id`) REFERENCES `menu_set`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
