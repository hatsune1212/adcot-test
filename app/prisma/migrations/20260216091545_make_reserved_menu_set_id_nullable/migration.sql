-- DropForeignKey
ALTER TABLE `reserved` DROP FOREIGN KEY `reserved_menu_set_id_fkey`;

-- DropIndex
DROP INDEX `reserved_menu_set_id_fkey` ON `reserved`;

-- AlterTable
ALTER TABLE `reserved` MODIFY `menu_set_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_menu_set_id_fkey` FOREIGN KEY (`menu_set_id`) REFERENCES `menu_set`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
