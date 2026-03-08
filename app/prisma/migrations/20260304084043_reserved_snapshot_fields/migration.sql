-- DropForeignKey
ALTER TABLE `reserved` DROP FOREIGN KEY `reserved_menu_set_id_fkey`;

-- DropIndex
DROP INDEX `reserved_menu_set_id_fkey` ON `reserved`;

-- AlterTable
ALTER TABLE `reserved` ADD COLUMN `snapshotMainMenuDuration` INTEGER NULL,
    ADD COLUMN `snapshotMainMenuName` VARCHAR(255) NULL,
    ADD COLUMN `snapshotMainMenuPrice` INTEGER NULL,
    ADD COLUMN `snapshotMainSalonAddress` VARCHAR(255) NULL,
    ADD COLUMN `snapshotMainSalonName` VARCHAR(255) NULL,
    ADD COLUMN `snapshotSetMenuDuration` INTEGER NULL,
    ADD COLUMN `snapshotSetMenuName` VARCHAR(255) NULL,
    ADD COLUMN `snapshotSetMenuPrice` INTEGER NULL,
    ADD COLUMN `snapshotSetSalonAddress` VARCHAR(255) NULL,
    ADD COLUMN `snapshotSetSalonName` VARCHAR(255) NULL,
    ADD COLUMN `snapshotType` VARCHAR(50) NULL,
    MODIFY `menu_set_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_menu_set_id_fkey` FOREIGN KEY (`menu_set_id`) REFERENCES `menu_set`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
