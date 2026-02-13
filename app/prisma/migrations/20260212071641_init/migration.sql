-- CreateTable
CREATE TABLE `menu` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `shop_id` INTEGER NOT NULL,
    `public` BOOLEAN NOT NULL DEFAULT false,
    `available` BOOLEAN NOT NULL DEFAULT true,
    `date` DATE NULL,
    `sub_category` JSON NULL,
    `title` VARCHAR(255) NULL,
    `description` VARCHAR(255) NULL,
    `precaution` VARCHAR(255) NULL,
    `price` INTEGER NULL,
    `time` INTEGER NULL,
    `picture` MEDIUMBLOB NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NULL,
    `password` VARCHAR(255) NULL,
    `first_name` VARCHAR(40) NULL,
    `family_name` VARCHAR(40) NULL,
    `first_name_kana` VARCHAR(40) NULL,
    `family_name_kana` VARCHAR(40) NULL,
    `birthday` DATE NULL,
    `gender` ENUM('man', 'woman', 'other') NULL,
    `tel` VARCHAR(13) NULL,
    `payment_method` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `last_login_at` DATETIME(3) NULL,
    `email_verified_at` DATETIME(3) NULL,
    `provider` ENUM('mail', 'line', 'google', 'apple') NULL,
    `status` ENUM('active', 'inactive', 'banned') NOT NULL DEFAULT 'active',

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `authorization_code` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `code` VARCHAR(6) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT false,
    `expire_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `password_reset_token` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `auth_user_id` INTEGER NOT NULL,
    `auth_user_type` ENUM('user', 'shop', 'admin') NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT false,
    `expire_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `menu` ADD CONSTRAINT `menu_shop_id_fkey` FOREIGN KEY (`shop_id`) REFERENCES `shop`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `authorization_code` ADD CONSTRAINT `authorization_code_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
