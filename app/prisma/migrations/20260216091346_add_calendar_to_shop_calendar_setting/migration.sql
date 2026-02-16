/*
  Warnings:

  - You are about to drop the column `payment_method` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `admin` MODIFY `name` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `shop_calendar_setting` ADD COLUMN `calendar` JSON NULL,
    MODIFY `bussiness_start_time` TIME NOT NULL,
    MODIFY `bussiness_end_time` TIME NOT NULL,
    MODIFY `last_accept_time` TIME NOT NULL;

-- AlterTable
ALTER TABLE `user` DROP COLUMN `payment_method`,
    ADD COLUMN `paymentMethod` ENUM('Cash', 'Card', 'PayPay') NULL;

-- CreateTable
CREATE TABLE `notification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `recipient_id` INTEGER NOT NULL,
    `recipient_type` ENUM('shop', 'admin') NOT NULL,
    `category` ENUM('reservation_created', 'reservation_canceled', 'reservation_confirmed', 'system') NOT NULL,
    `title` VARCHAR(255) NULL,
    `body` VARCHAR(255) NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `read_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `favorite` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `target_id` INTEGER NOT NULL,
    `user_id` INTEGER NOT NULL,
    `target_type` ENUM('menu', 'shop') NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
