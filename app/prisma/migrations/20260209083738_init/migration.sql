/*
  Warnings:

  - Added the required column `updated_at` to the `shop` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `shop_email_key` ON `shop`;

-- AlterTable
ALTER TABLE `shop` ADD COLUMN `address` VARCHAR(255) NULL,
    ADD COLUMN `admin_memo` VARCHAR(255) NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `created_by_admin_id` INTEGER NULL,
    ADD COLUMN `description` VARCHAR(255) NULL,
    ADD COLUMN `equipment` VARCHAR(255) NULL,
    ADD COLUMN `map` VARCHAR(191) NULL,
    ADD COLUMN `name` VARCHAR(255) NULL,
    ADD COLUMN `paymentMethod` ENUM('Cash', 'Card', 'PayPay') NULL,
    ADD COLUMN `picture` VARCHAR(191) NULL,
    ADD COLUMN `post_code` VARCHAR(15) NULL,
    ADD COLUMN `precaution` VARCHAR(255) NULL,
    ADD COLUMN `station` JSON NULL,
    ADD COLUMN `tel` VARCHAR(13) NULL,
    ADD COLUMN `updated_at` DATETIME(3) NOT NULL,
    MODIFY `email` VARCHAR(255) NULL;
