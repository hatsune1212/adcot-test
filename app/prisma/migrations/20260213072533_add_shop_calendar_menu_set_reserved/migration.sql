-- CreateTable
CREATE TABLE `shop_calendar_setting` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `shop_id` INTEGER NOT NULL,
    `bussiness_start_time` DATETIME(3) NOT NULL,
    `bussiness_end_time` DATETIME(3) NOT NULL,
    `last_accept_time` DATETIME(3) NOT NULL,
    `regular_holidays` JSON NULL,
    `special_holidays` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_set` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `shop_id` INTEGER NOT NULL,
    `main_menu_id` INTEGER NOT NULL,
    `set_menu_id` INTEGER NOT NULL,
    `price` INTEGER NOT NULL,
    `transfer_price` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reserved` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `menu_set_id` INTEGER NOT NULL,
    `user_id` INTEGER NOT NULL,
    `shop_id` INTEGER NOT NULL,
    `reserve_start_at` DATETIME(3) NOT NULL,
    `reserve_end_at` DATETIME(3) NOT NULL,
    `status` ENUM('pending', 'confirmed', 'canceled', 'no_show', 'completed') NOT NULL,
    `price` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `shop_calendar_setting` ADD CONSTRAINT `shop_calendar_setting_shop_id_fkey` FOREIGN KEY (`shop_id`) REFERENCES `shop`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_set` ADD CONSTRAINT `menu_set_shop_id_fkey` FOREIGN KEY (`shop_id`) REFERENCES `shop`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_set` ADD CONSTRAINT `menu_set_main_menu_id_fkey` FOREIGN KEY (`main_menu_id`) REFERENCES `menu`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_set` ADD CONSTRAINT `menu_set_set_menu_id_fkey` FOREIGN KEY (`set_menu_id`) REFERENCES `menu`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_menu_set_id_fkey` FOREIGN KEY (`menu_set_id`) REFERENCES `menu_set`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reserved` ADD CONSTRAINT `reserved_shop_id_fkey` FOREIGN KEY (`shop_id`) REFERENCES `shop`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
